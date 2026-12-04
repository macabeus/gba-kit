import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { HeadlessRuntime } from '../headless-runtime.js';

/** ARM: `b .`, a ROM that spins in place. */
const SPIN_ROM = new Uint8Array([0xfe, 0xff, 0xff, 0xea]);

describe('outputDir', () => {
  let tempDir: string;
  let romPath: string;

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'gba-node-'));
    romPath = join(tempDir, 'spin.gba');
    await writeFile(romPath, SPIN_ROM);
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('is created when a file is first written to it', async () => {
    const outputDir = join(tempDir, 'not', 'yet', 'there');
    const runtime = await HeadlessRuntime.create({ romPath, outputDir, logFn: () => {} });

    await runtime.executeScript(`
      await wait({ frames: 1 });
      await takeScreenshot({ name: 'shot' });
      await takeMemorySnapshot({ name: 'io', region: 'io' });
      await saveState({ name: 'state' });
    `);
    await runtime.writeFinalSaveState();

    for (const file of ['screenshot-shot.png', 'memory-io.json', 'savestate-state.json', 'final_save.json']) {
      expect(existsSync(join(outputDir, file)), file).toBe(true);
    }
  });

  it('is created again when it is removed between writes', async () => {
    const outputDir = join(tempDir, 'out');
    const runtime = await HeadlessRuntime.create({ romPath, outputDir, logFn: () => {} });

    await runtime.engine.takeScreenshot({ name: 'first' });
    await rm(outputDir, { recursive: true });
    await runtime.writeFinalSaveState();

    expect(existsSync(join(outputDir, 'final_save.json'))).toBe(true);
  });
});
