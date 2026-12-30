import { build } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';

const dest = '../gateway/src/main/resources/static';
await mkdir(dest + '/assets', { recursive: true });
for (const name of ['index.html', 'assets/style.css', 'assets/sentinel.svg']) {
  await copyFile('src/' + name, dest + '/' + name);
}
for (const name of ['inter', 'manrope', 'noto-sans-arabic']) {
  const script = name === 'noto-sans-arabic' ? 'arabic' : 'latin';
  const folder = 'node_modules/@fontsource-variable/' + name;
  await copyFile(`${folder}/files/${name}-${script}-wght-normal.woff2`, dest + '/assets/' + name + '.woff2');
  await copyFile(folder + '/LICENSE', '../licenses/' + name + '.txt');
}
await copyFile('node_modules/lucide/LICENSE', '../licenses/lucide.txt');
await copyFile('node_modules/three/LICENSE', '../licenses/three.txt');
await build({
  entryPoints: { app: 'src/main.js' },
  splitting: true,
  chunkNames: '[name]',
  bundle: true,
  format: 'esm',
  target: 'es2021',
  minify: true,
  legalComments: 'none',
  outdir: dest + '/assets',
});
