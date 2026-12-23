import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/**
 * Writes `sw.js` after the build with the exact list of files in it, so the
 * app opens without internet after the first visit. The cache name is a hash
 * of the contents: a new deploy means a new cache, and the old one is removed.
 */
export function serviceWorker(): Plugin {
  let outDir = '';
  return {
    name: 'openglide-service-worker',
    apply: 'build',
    configResolved: (config) => {
      outDir = join(config.root, config.build.outDir);
    },
    closeBundle: () => {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js' && !f.name.endsWith('.map'))
        .map((f) => join(f.parentPath, f.name).slice(outDir.length + 1).replaceAll('\\', '/'))
        .sort();
      const hash = createHash('sha256');
      for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)));
      const source = readFileSync(join(import.meta.dirname, 'sw.template.js'), 'utf8')
        .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
        .replace("['__FILES__']", JSON.stringify(files));
      writeFileSync(join(outDir, 'sw.js'), source);
    },
  };
}
