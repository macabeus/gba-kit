---
'@gba-kit/gba-node': patch
---

`outputDir` is created if it is missing. Every write — `takeScreenshot()`, `record()`, `takeMemorySnapshot()`, `saveState()` and `runtime.writeFinalSaveState()` — creates the directory and any missing parent first, where it threw `ENOENT` after the emulation leading up to it had already run. The directory is created on each write, so one removed while a script runs comes back.
