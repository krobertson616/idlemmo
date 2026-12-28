import { build } from 'esbuild';
import { readFileSync as read, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const bundle = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  outdir: 'dist',
  loader: { '.woff2': 'dataurl', '.woff': 'dataurl' },
  legalComments: 'inline',
  target: 'es2022',
});
const part = (ext) => bundle.outputFiles.find((f) => f.path.endsWith(ext)).text;
const licenses = [
  'three/LICENSE',
  'lucide/LICENSE',
  '@fontsource/dm-sans/LICENSE',
  '@fontsource/cinzel/LICENSE',
]
  .map((p) => read('node_modules/' + p, 'utf8'))
  .join('\n');
const html = read('index.html', 'utf8')
  .replace('<!--styles-->', () => '<style>' + part('.css') + '</style>')
  .replace(
    '<!--game-->',
    () => '<script>' + part('.js') + '</script><!--\n' + licenses.replaceAll('--', '- -') + '\n-->',
  );
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT || 5173);
  createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(read('dist/index.html'));
  }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
}
