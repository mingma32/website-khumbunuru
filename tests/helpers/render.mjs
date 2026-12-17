import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import ts from 'typescript';

const root = resolve(import.meta.dirname, '../..');
const cache = new Map();
const navigation = 'data:text/javascript;base64,' + Buffer.from('export function usePathname(){return "/";} export function notFound(){throw new Error("Route not found");}').toString('base64');
const image = 'data:text/javascript;base64,' + Buffer.from(`import {createElement} from ${JSON.stringify(import.meta.resolve('react'))}; export default function Image({preload, ...props}){return createElement('img',props);}`).toString('base64');
const link = 'data:text/javascript;base64,' + Buffer.from(`import {createElement} from ${JSON.stringify(import.meta.resolve('react'))}; export default function Link(props){return createElement('a',props);}`).toString('base64');

// Render app Server Components without a Next runtime; production checks cover Next tags.
export function moduleUrl(file) {
  file = resolve(root, file);
  if (cache.has(file)) return cache.get(file);
  let code = ts.transpileModule(readFileSync(file, 'utf8'), {compilerOptions: {jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText;
  code = code.replace(/import ['"][^'"]+\.css['"];?/g, '');
  code = code.replace(/from (["'])([^"']+)\1/g, (_, quote, spec) => {
    let url;
    if (spec === 'next/navigation') url = navigation;
    else if (spec === 'next/image') url = image;
    else if (spec === 'next/link') url = link;
    else if (spec.startsWith('@/') || spec.startsWith('.')) {
      const base = spec.startsWith('@/') ? resolve(root, spec.slice(2)) : resolve(dirname(file), spec);
      const dependency = ['', '.tsx', '.ts', '.mjs'].map(ext => base + ext).find(existsSync);
      assert.ok(dependency, `Missing module: ${spec}`);
      url = moduleUrl(dependency);
    } else url = import.meta.resolve(spec);
    return 'from ' + JSON.stringify(url);
  });
  const url = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  cache.set(file, url);
  return url;
}
