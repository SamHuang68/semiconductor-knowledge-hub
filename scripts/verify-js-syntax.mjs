/**
 * verify-js-syntax.mjs - Syntax gate for all tracked JS/MJS files (Rule 0004 / 2.37.1)
 *
 * Runs `node --check` on every git-tracked `.js` and `.mjs` file so duplicate
 * declarations or syntax errors introduced by merges can never ship to production.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Retrieve all git-tracked JavaScript files in the repository.
 *
 * @returns {string[]} Relative paths of tracked `.js` and `.mjs` files.
 */
function listTrackedJsFiles() {
  const out = execFileSync('git', ['ls-files', '*.js', '*.mjs'], {
    cwd: ROOT_DIR,
    encoding: 'utf8'
  });
  return out.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
}

const files = listTrackedJsFiles().filter(f => existsSync(path.join(ROOT_DIR, f)));
const failures = [];

for (const file of files) {
  try {
    execFileSync(process.execPath, ['--check', path.join(ROOT_DIR, file)], { stdio: 'pipe' });
  } catch (err) {
    const firstLine = (err.stderr?.toString() || err.message || '').trim().split(/\r?\n/).slice(0, 4).join(' | ');
    failures.push({ file, message: firstLine });
  }
}

if (failures.length > 0) {
  console.error(`[FAIL] JS 語法檢查失敗（${failures.length} / ${files.length} 檔）：`);
  for (const f of failures) {
    console.error(`  - ${f.file}: ${f.message}`);
  }
  process.exit(1);
}

console.log(`[PASS] JS 語法門禁通過：${files.length} 個追蹤 .js/.mjs 檔案全數通過 node --check`);
