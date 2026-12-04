import fs from 'fs/promises';
import path from 'path';

/**
 * Writes `fileName` into `outputDir`, creating any missing directory first. Created on
 * every write, not once up front, so a directory removed while a script runs comes back.
 */
export async function writeOutputFile(outputDir: string, fileName: string, data: string | Uint8Array): Promise<void> {
  const filePath = path.join(outputDir, fileName);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, data);
}
