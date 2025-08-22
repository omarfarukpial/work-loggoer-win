# Boot Log (Windows Power History)

Modern Windows desktop app (Angular + Electron) that reads Windows Event Logs and shows daily power on/off times and total work time. Features a live "Today" timer, date range filtering, CSV export, gorgeous dark UI, and a Windows installer.

## Download (Windows)

- Portable build and installer are generated under the `release/` folder during packaging.
- Latest local build: `release/Boot Log-Setup-0.0.0.exe` → double‑click to install.
- If you know me you can accept the blue sceen warning and proceed, I do not have the publisher account for now.

> If this repository is published to GitHub with Releases, upload the generated EXE from the `release/` directory and link it here.

## Highlights

- Daily summary: first (power on) and last (power off) event per day
- Work Time per day and CSV export
- Live Today card with a big HH:MM:SS timer and today’s on time
- Date range filter with fixed bounds (earliest..yesterday)
- Beautiful dark theme by default; theme toggle available
- Slim, rounded, orange table scrollbar

## Dev setup

Requirements: Node 18+, Windows 10/11, PowerShell 5.1+.

Install dependencies:
```bash
npm install
```

Run in dev (Angular only):
```bash
npm start
```

Run Electron in dev (Angular + Electron):
```bash
npm run electron:dev
```

## Build and package (Windows .exe)

1) Build Angular app:
```bash
npm run build
```

2) Package Electron app (NSIS installer):
```bash
npm run electron:build
```

Artifacts:
- Installer: `release/Boot Log-Setup-0.0.0.exe`
- Unpacked: `release/win-unpacked/`

Notes:
- If packaging fails on `winCodeSign` with a symlink error, enable Windows Developer Mode or run the build as Administrator, then retry.

## How it works

- Electron main process invokes PowerShell (`Get-WinEvent`) to read logs.
- Timestamps are converted to ISO, summarized into daily rows, and sent to Angular via IPC.
- Angular renders the table, Today card (live timer), and handles CSV export and date range.

## Folder structure

```
electron/            # Electron main, preload, backend services
src/                 # Angular app
release/             # Build outputs (created by electron-builder)
```

## Credits

© Omar Faruk Pial

