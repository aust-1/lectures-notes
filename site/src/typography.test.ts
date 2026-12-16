import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Apostrophe droite exclusivement, jamais l'apostrophe typographique U+2019, dans tout le dépôt
// (cours, composants, configuration du site, déploiement).
const root = join(import.meta.dirname, '../..');

function files(path: string): string[] {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => files(join(path, name)));
}

describe('typographie', () => {
  it("n'utilise jamais l'apostrophe typographique dans le dépôt", () => {
    const offenders = [
      'site/docs',
      'site/src',
      'site/docusaurus.config.ts',
      'site/sidebars.ts',
      'docker',
      '.github',
      'README.md',
    ]
      .flatMap((path) => files(join(root, path)))
      .filter((f) => !f.endsWith('typography.test.ts') && readFileSync(f, 'utf8').includes('’'))
      .map((f) => f.slice(root.length + 1));
    expect(offenders).toEqual([]);
  });
});
