WestCoast Marine Plotter 9.5.2 — large MBTiles support

Extract the ZIP. In your GitHub repository, place all extracted files and the images folder alongside the current plotter index.html in the published source. Commit the update to your publishing branch. If you use a custom deployment workflow, ensure it includes the worker, JavaScript modules and WASM file. Keep chart files out of the repository. Saved data does not automatically transfer from another domain. Keep the same GitHub Pages site address and browser profile. Do not clear site data. Close the old app and reopen online to update. The browser tab title shows 9.5.2. Opening index.html directly from disk will not run the module worker.

Select a fully downloaded local .mbtiles file in the chart importer. Leave the app open while it saves. The file stays on the device. Keep enough storage for both the new file copy and the old saved chart during replacement. SESSION ONLY means saving failed and the previous saved chart remains available on restart.

The app uses a bundled read-only SQLite worker to read individual database pages. It accepts raster PNG, JPEG and WebP MBTiles. The scale bar shows zoom range instead of counting all tiles. An indexed tiles table is recommended for fast panning. Check chart coverage at a supported zoom and test offline reopening before relying on availability. Retain original files separately.

This experimental plotter is not certified navigation equipment. Keep approved charts and independent navigation equipment available.

