import { cp, mkdir, rm } from 'node:fs/promises';

const output = new URL('../dist/', import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output);
for (const [source, target] of [['site', 'client'], ['server', 'server']]) {
  await cp(new URL('../src/' + source + '/', import.meta.url), new URL(target + '/', output), { recursive: true });
}
