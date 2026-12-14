WestCoast Marine Plotter — V9.5.1 Tools Fix

Based on the V9.4 Vector Tools build.

Included:
- Full Screen control inside Tools (browser support varies).
- Distance units: nautical miles (NM), kilometres (km), miles (mi).
- Speed units: knots, km/h, mph. The live GPS speed display follows this setting.
- Depth units: metres or feet preference, saved locally for future depth displays. This build does not yet contain a depth-data display.
- Vector Line remains inside Tools; its projected distance label follows the selected distance unit.
- Draggable A/B measurement flags with a connecting line and live distance label; starting a new measurement clears the previous one.
- No AIS targets, tracking or overlays.
- Unit choices are saved locally on this device.
- Service-worker cache updated to V9.5.1.

Netlify deployment:
1. Extract this ZIP.
2. Upload the CONTENTS of the WestCoast_Marine_Plotter_v9_5_1_Tools_Fix folder to the Netlify site (do not upload the enclosing folder as an extra nested directory).
3. Open/reload the app and allow the service worker to update.
4. Do NOT clear browser/site data. Imported MBTiles and saved marks are stored locally; clearing site data may delete them.

Android display:
The Full Screen button uses the browser Fullscreen API where supported. To hide the browser address bar reliably, use the browser menu's Install app / Add to Home screen option and launch the installed app.

Safety:
This is an experimental chartplotter, not certified navigation equipment. Keep approved charts and independent navigation/safety equipment available.
