// 瀏覽器層門禁共用：找出可用的 playwright 套件與瀏覽器，不必先設定環境變數。
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

export function resolvePlaywrightPackage() {
  const require = createRequire(import.meta.url);
  const candidates = [];
  if (process.env.PLAYWRIGHT_PACKAGE) candidates.push(process.env.PLAYWRIGHT_PACKAGE);
  candidates.push('playwright', 'playwright-core');

  try {
    const globalRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (globalRoot) {
      candidates.push(path.join(globalRoot, 'playwright'), path.join(globalRoot, 'playwright-core'));
    }
  } catch { /* ignore */ }

  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const npxDir = path.join(localAppData, 'npm-cache', '_npx');
  if (existsSync(npxDir)) {
    try {
      for (const entry of readdirSync(npxDir)) {
        candidates.push(
          path.join(npxDir, entry, 'node_modules', 'playwright'),
          path.join(npxDir, entry, 'node_modules', 'playwright-core')
        );
      }
    } catch { /* ignore */ }
  }

  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch { /* try next */ }
  }
  throw new Error('找不到 playwright 或 playwright-core 套件；請安裝或設定 PLAYWRIGHT_PACKAGE 環境變數');
}

export function resolveBrowserLaunchOptions() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const msPlaywrightDir = path.join(localAppData, 'ms-playwright');
  const exeCandidates = [
    path.join(msPlaywrightDir, 'chromium-1234', 'chrome-win64', 'chrome.exe')
  ];

  if (existsSync(msPlaywrightDir)) {
    try {
      const dirs = readdirSync(msPlaywrightDir)
        .filter(name => /^chromium-\d+$/.test(name))
        .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
      for (const dir of dirs) {
        exeCandidates.push(path.join(msPlaywrightDir, dir, 'chrome-win64', 'chrome.exe'));
      }
    } catch { /* ignore */ }
  }

  exeCandidates.push(
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome' // GitHub 的 ubuntu 執行環境內建
  );

  for (const exe of exeCandidates) {
    if (existsSync(exe)) {
      return { executablePath: exe, headless: true };
    }
  }
  return { channel: 'msedge', headless: true };
}
