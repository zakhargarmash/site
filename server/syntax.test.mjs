// Фронтенд-скрипты должны хотя бы разбираться: одна лишняя строка ломает весь сайт.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
for(const f of readdirSync(root).filter(n=>n.endsWith('.js'))){
  test(`${f} parses`,()=>{assert.doesNotThrow(()=>execFileSync(process.execPath,['--check',f],{cwd:root,stdio:'pipe'}))});
}
