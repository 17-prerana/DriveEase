const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');
const roots = ['app.js', 'server.js', 'seed-data.js', 'config', 'controllers', 'middleware', 'repositories', 'routes', 'scripts', 'test'];
const files = [];

function collect(target) {
  const absolute = path.resolve(projectRoot, target);
  if (fs.statSync(absolute).isFile()) return files.push(absolute);
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    const child = path.join(absolute, entry.name);
    if (entry.isDirectory()) collect(child);
    else if (entry.isFile() && child.endsWith('.js')) files.push(child);
  }
}

for (const root of roots) collect(root);
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log(`Syntax check passed for ${files.length} JavaScript files.`);
