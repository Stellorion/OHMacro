# OHMacro

A macro recorder for Windows. It records your mouse and keyboard, lets you edit what was captured, and plays it back once, a set number of times, or until you stop it.

Built with Tauri 2, Rust, React, TypeScript, Tailwind CSS and shadcn/ui.

## Features

- Record clicks, scrolling, mouse movement and keyboard input. Each can be turned off.
- Capture the full mouse path, or only where the mouse starts and stops.
- Edit actions in a list: change delays, disable, insert, delete or drag to reorder.
- Undo the last 20 edits with Ctrl+Z.
- Inspect the macro on a scrollable timeline.
- Repeat a macro, with a delay between loops.
- Set your own hotkeys.
- Export settings and the recorded macro to a JSON file, and import them again.
- Keep the app running in the system tray.

## Using it

| Action | Default hotkey |
| --- | --- |
| Start or stop recording | Ctrl+F9 |
| Start or stop playback | Ctrl+F10 |

Press the record hotkey, do the task, then press it again. Press the play hotkey to run it. An "OHM ENABLED" badge appears next to the cursor when playback starts, and "OHM DISABLED" when it ends.

If a macro already exists, OHMacro asks before recording over it. You can turn this off under Options.

### Editing

Key presses, clicks and runs of mouse movement are grouped into single rows. Double-click a row to see the individual events. Select a row to change its details in the inspector, such as the key, mouse button, coordinates or wait time.

### Hotkeys

Click a hotkey in the Hotkeys panel and press the new combination. F1 to F12, Insert, Home, End, Page Up, Page Down and Pause can be used alone. Letters, numbers and Space need Ctrl, Alt or Shift.

## Building from source

You need:

- Windows 10 or 11
- [Node.js](https://nodejs.org/) (LTS)
- [Rust](https://rustup.rs/)
- The other [Tauri prerequisites for Windows](https://tauri.app/start/prerequisites/)

Install the dependencies and start the app in development mode:

```bash
npm install
npm run tauri dev
```

To build an installer:

```bash
npm run tauri build
```

The output is written to `src-tauri/target/release/bundle`.

To run the Rust tests:

```bash
cd src-tauri
cargo test
```

## Project layout

```
src/
  components/    Panels and UI. shadcn/ui files are in components/common
  hooks/         State shared with the backend
  lib/           Event grouping and key names
src-tauri/src/
  commands/      Functions the frontend calls
  macros/        Recording, playback and saving
public/
  indicator.html The on-screen playback badge
```

## Where your data is kept

Settings and the current macro are saved in the app's config folder under `%APPDATA%`, as `settings.json` and `macro.json`.

A recording contains everything you typed while it was running, including passwords. Exported profiles contain it too, so check a file before you share it.

## Known limitations

- Windows only.
- Playback uses screen coordinates. If a window has moved or the resolution has changed, clicks can miss.
- Windows may block input sent to programs running as administrator unless OHMacro is also run as administrator.
- Some games ignore simulated input.