# Lampa VLC Fix

A small [Lampa](https://github.com/yumata/lampa-source) plugin for Android TV that fixes **VLC closing immediately when it is started from Lampa as an external player** (black screen, then back to Lampa).

## The problem

On some Android TV devices (seen on Android 14 with Lampa 1.13.x and VLC 3.7.x) VLC opens and closes at once when Lampa starts it. The log shows two `VideoPlayerActivity` windows: Lampa launches VLC inside its own Android task, then VLC opens a second player window and finishes the first one, which ends playback. Starting the same stream with the `NEW_TASK` flag (for example from `adb`) works.

Related reports: [LAMPA issue #102](https://github.com/lampa-app/LAMPA/issues/102), [vlc-android #3377](https://code.videolan.org/videolan/vlc-android/-/issues/3377).

## What the plugin does

When Lampa is about to start an external player, the plugin shows a small menu:

- **System player chooser**: the normal Lampa behaviour. Watch progress is kept.
- **VLC (fixed launch)**: opens VLC through an `intent://` link with the `NEW_TASK` flag, so VLC does not close.

Nothing is intercepted until you choose the VLC entry. Menu texts follow the Lampa interface language (English, Russian, Ukrainian, Belarusian; English for others).

## Install

In Lampa open **Settings -> Extensions**, add a plugin and enter:

```
https://ekutiaedu.github.io/lampa-vlc-fix/vlc-fix.js
```

Restart Lampa. Set the player to **External** in the Lampa player settings.

The file is served by GitHub Pages and follows the `main` branch. For a pinned version use `https://cdn.jsdelivr.net/gh/ekutiaEdu/lampa-vlc-fix@v1.0.0/vlc-fix.js`. The `raw.githubusercontent.com` link does not work for plugins: it is served as plain text and the browser refuses to run it as a script.

## Limits

- Android only. VLC (`org.videolan.vlc`) must be installed.
- Watch progress is **not** saved when VLC is started this way. Lampa gets the position back only through its native player bridge, which this launch path bypasses. Use the system chooser if you need progress.
- Tested on one device only: JMGO N1S 4K (Android TV 14), Lampa 1.13.7, VLC 3.7.2. Reports from other devices are welcome as issues.

## How it works

Lampa starts external players through the global `AndroidJS.openPlayer(url, json)`. The plugin replaces `AndroidJS` with a wrapper that forwards every call unchanged, except `openPlayer`, which shows the menu first. For VLC it navigates to:

```
intent://<url without scheme>#Intent;scheme=http;action=android.intent.action.VIEW;type=video/*;package=org.videolan.vlc;launchFlags=0x10000000;S.title=<title>;end
```

## License

MIT
