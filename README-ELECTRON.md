# Boot Log Desktop (Angular + Electron)

Run in dev:
- npm install
- npm run electron:dev (starts Angular dev server and launches Electron)

Build installer (.exe):
- npm run electron:build

Features:
- Auto-fetch Windows Event Logs (System) for last 60 days
- Show daily first/last events as Power On/Off
- Menu: Refresh, Export CSV, Settings
- Dark/Light theme toggle

Notes:
- Requires Windows and PowerShell access to Get-WinEvent
- If execution policy blocks, the app uses '-ExecutionPolicy Bypass'
