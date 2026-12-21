# HueFont browser extension

Manifest V3 extension for Chrome, Edge, Brave, Opera and Arc. Plain JavaScript, no build step.

- `popup.html` / `popup.js`: the toolbar popup (images on the page, drop box, one colour, scan this site, recent picks).
- `content.js`: put into a page only when asked. Image picker, one-colour loupe and the agent-style site scan, all in a shadow root.
- `background.js`: right-click menu, the Alt+Shift+H shortcut, and reading colours from a screenshot of the visible tab (`activeTab`), so it needs no access to other sites.
- `panel.html` / `panel.js`: the results panel, framed into the page or shown in the popup.
- `palette.js`: colour maths shared by all of the above, plus the API address (`HUEFONT_API`).

Matching photos come from the HueFont API (`/v1/photos`); the Unsplash key stays on the server.

## Try it

Open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick this folder.

## Package the download on huefont.in

From the repo root, in PowerShell:

```powershell
Remove-Item -Recurse -Force "$env:TEMP\huefont-extension" -ErrorAction SilentlyContinue; Copy-Item extension "$env:TEMP\huefont-extension" -Recurse; Remove-Item "$env:TEMP\huefont-extension\README.md"; Compress-Archive "$env:TEMP\huefont-extension" apps/web/public/huefont-extension.zip -Force
```

If the API moves, change `HUEFONT_API` in `palette.js` and the matching entry in `manifest.json` `host_permissions`.
