// Where the one-off asset tools read from and write to.
// The raw downloads are kept outside the repository (they are about 80 MB).
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
export const RAW = path.resolve(here, '../../assets/space/raw');
export const OUT = path.resolve(here, '../public/space');
