import init from './wa-sqlite.js';
import * as SQLite from './sqlite-api.js';
import {Base} from './VFS.js';

// One read-only database per dedicated worker. Never materialise the whole file.
class ChartFile extends Base {
 name='chart';
 reader=new FileReaderSync();
 constructor(file){super(); this.file=file}
 xOpen(path,id,flags,out){
  if(!(flags & SQLite.SQLITE_OPEN_MAIN_DB))return SQLite.SQLITE_CANTOPEN;
  out.setInt32(0,SQLite.SQLITE_OPEN_READONLY,true);
  return SQLite.SQLITE_OK;
 }
 xClose(){return SQLite.SQLITE_OK}
 xAccess(path,flags,out){out.setInt32(0,0,true);return SQLite.SQLITE_OK}
 xFileSize(id,out){out.setBigInt64(0,BigInt(this.file.size),true);return SQLite.SQLITE_OK}
 xRead(id,target,offset){
  try{
   const bytes=new Uint8Array(this.reader.readAsArrayBuffer(this.file.slice(offset,offset+target.length)));
   target.set(bytes);
   if(bytes.length===target.length)return SQLite.SQLITE_OK;
   target.fill(0,bytes.length);
   return SQLite.SQLITE_IOERR_SHORT_READ;
  }catch(e){
   this.failure='Cannot read the chart at byte '+offset+'. Copy it to local storage and select it again. '+e.message;
   return SQLite.SQLITE_IOERR;
  }
 }
}
let sql,db,vfs;
async function query(statement,params=[]){
 for await(const stmt of sql.statements(db,statement)){
  sql.bind_collection(stmt,params);
  if(await sql.step(stmt)===SQLite.SQLITE_ROW)
   return sql.row(stmt).map(v=>v instanceof Uint8Array?v.slice():v);
 }
 return [];
}
async function open(file){
 vfs=new ChartFile(file);
 sql=SQLite.Factory(await init());
 sql.vfs_register(vfs,false);
 db=await sql.open_v2('map.mbtiles',SQLite.SQLITE_OPEN_READONLY,vfs.name);
 await sql.exec(db,'PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; PRAGMA cache_size=-16384; PRAGMA mmap_size=0; PRAGMA temp_store=MEMORY;');
 // Retain the read transaction for the lifetime of this immutable file.
 await sql.exec(db,'BEGIN');
 const md={};
 if((await query("SELECT 1 FROM sqlite_master WHERE lower(name)='metadata'"))[0]){
  await sql.exec(db,"SELECT lower(name),value FROM metadata WHERE lower(name) IN ('scheme','format')",([k,v])=>md[k]=String(v).toLowerCase());
 }
 const format=md.format||'png';
 if(!['png','jpg','jpeg','webp'].includes(format))throw Error('Unsupported chart format. Choose raster MBTiles with PNG, JPEG or WebP tiles.');
 const [minZoom]=await query('SELECT min(zoom_level) FROM tiles');
 const [maxZoom]=await query('SELECT max(zoom_level) FROM tiles');
 if(!Number.isInteger(minZoom)||!Number.isInteger(maxZoom)||minZoom<0||maxZoom>32)throw Error('Empty chart or invalid zoom levels.');
 const [sample]=await query('SELECT tile_data, tile_column, tile_row FROM tiles LIMIT 1');
 if(!(sample instanceof Uint8Array)||sample.length<8)throw Error('Missing tile image.');
 return {format,scheme:md.scheme==='xyz'?'xyz':'tms',minZoom,maxZoom,sample};
}
// Keep one prepared statement per reader. The message chain serializes all access.
let statements,lookup;
async function tileBytes(coords){
 if(!lookup){
  statements=sql.statements(db,'SELECT tile_data FROM tiles WHERE zoom_level=? AND tile_column=? AND tile_row=? LIMIT 1');
  lookup=(await statements.next()).value;
 }
 try{
  sql.bind_collection(lookup,coords);
  if(await sql.step(lookup)===SQLite.SQLITE_ROW){
   const bytes=sql.row(lookup)[0];
   return bytes instanceof Uint8Array?bytes.slice():undefined;
  }
 }finally{await sql.reset(lookup)}
}
async function handle({id,file,coords}){
 try{
  const value=file?await open(file):await tileBytes(coords);
  postMessage({id,value},value instanceof Uint8Array?[value.buffer]:[]);
 }catch(e){postMessage({id,error:vfs?.failure||e.message||String(e)})}
}
let pending=Promise.resolve();
onmessage=e=>{pending=pending.then(()=>handle(e.data))};

