/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS loader must register before loading TypeScript tests. */
// In-process TypeScript test loader, also usable where child-process spawning is restricted.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args);
};
require.extensions['.ts'] = (module, filename) => {
  const result = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX},
    fileName: filename,
  });
  module._compile(result.outputText, filename);
};
require.extensions['.tsx'] = require.extensions['.ts'];
for (const file of fs.readdirSync(path.join(root, 'tests')).filter(file => file.endsWith('.test.ts'))) {
  require(path.join(root, 'tests', file));
}
