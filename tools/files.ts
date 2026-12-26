import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** All files under a folder, as paths relative to it. */
export const listFiles = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && d.name !== '.DS_Store')
    .map((d) => join(d.parentPath, d.name).slice(dir.length + 1)).sort();
