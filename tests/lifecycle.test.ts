import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { App } from 'obsidian-test-mocks/obsidian';
import Plugin from '../src/main';
import { formatImportReport } from '../src/modal';
import manifest from '../manifest.json';

const xml = readFileSync('tests/fixtures/cherry-small-fixture.ctd', 'utf8');
afterEach(() => vi.restoreAllMocks());
function deferred() { let resolve!: () => void; const promise = new Promise<void>((r) => { resolve = r; }); return { promise, resolve }; }
describe('disable during import', () => {
 it.each(['createFolder', 'createBinary', 'create'] as const)('keeps a pending %s output but starts no next operation after unload', async (method) => {
  const app = App.createConfigured__({ files: {} }); const p = new Plugin(app as never, manifest as never);
  const gate = deferred(); const original = app.vault[method].bind(app.vault);
  const events: string[] = [];
  for (const key of ['createFolder', 'createBinary', 'create'] as const) {
   const real = app.vault[key].bind(app.vault);
   vi.spyOn(app.vault, key).mockImplementation((...args: unknown[]) => { events.push(key); return (real as (...a: unknown[]) => Promise<never>)(...args); });
  }
  const pending = vi.spyOn(app.vault, method).mockImplementation(async (...args: unknown[]) => { events.push(method); await gate.promise; return (original as (...a: unknown[]) => Promise<never>)(...args); });
  const run = p.importXml(xml, 'fixture.ctd', { folder: 'Partial' }).then(() => '', (e: Error) => e.message);
  await vi.waitFor(() => expect(pending).toHaveBeenCalledTimes(1)); const started = events.length;
  p.onunload(); gate.resolve(); const message = await run;
  expect(message).toContain('disabled'); expect(message).toContain('kept'); expect(events).toHaveLength(started);
  expect(app.vault.getAbstractFileByPath('Partial')).not.toBeNull();
  if (method === 'createBinary') expect(app.vault.getFiles().filter((f) => f.extension === 'png')).toHaveLength(1);
  if (method === 'create') expect(app.vault.getMarkdownFiles()).toHaveLength(1);
  const before = app.vault.getFiles().map((f) => f.path);
  await expect(p.importXml(xml, 'fixture.ctd', { folder: 'Disabled' })).rejects.toThrow('disabled');
  pending.mockRestore();
  const next = new Plugin(app as never, manifest as never);
  await expect(next.importXml(xml, 'fixture.ctd', { folder: 'Partial' })).rejects.toThrow('destination exists');
  expect(app.vault.getFiles().map((f) => f.path)).toEqual(before);
  expect((await next.importXml(xml, 'fixture.ctd', { folder: 'Retry' })).notes).toHaveLength(7);
  expect(before.every((path) => app.vault.getFileByPath(path))).toBe(true);
 });
 it('skips onLayoutReady setup if unloaded before layout finishes', async () => {
  const app = App.createConfigured__({ files: {} });
  let readyCb: (() => void) | null = null;
  vi.spyOn(app.workspace, 'onLayoutReady').mockImplementation((cb: () => void) => { readyCb = cb; });
  const p = new Plugin(app as never, manifest as never);
  const regInterval = vi.spyOn(p, 'registerInterval');
  await p.onload();
  p.onunload();
  readyCb?.();
  expect(regInterval).not.toHaveBeenCalled();
 });
});

describe('file read guards and modal accessibility', () => {
 it('rejects empty 0-byte .ctd files before reading text', async () => {
  const app = App.createConfigured__({ files: {} });
  const p = new Plugin(app as never, manifest as never);
  const emptyFile = new File([], 'empty.ctd', { type: 'text/xml' });
  await expect(p.readFile(emptyFile)).rejects.toThrow('empty');
 });

 it('labels the preview tree and disables Import after a failed file selection', async () => {
  const app = App.createConfigured__({ files: {} });
  const p = new Plugin(app as never, manifest as never);
  const modal = p.openImport(xml, 'fixture.ctd');
  const tree = modal.contentEl.querySelector('ul.cherrytree-import-tree');
  expect(tree?.getAttribute('aria-label')).toBe('Import preview tree');
  const importBtn = Array.from(modal.contentEl.querySelectorAll('button')).find((b) => b.textContent === 'Import notes');
  expect(importBtn?.disabled).toBe(false);

  const picker = modal.contentEl.querySelector<HTMLInputElement>('input[type="file"]');
  const errorEl = modal.contentEl.querySelector('.cherrytree-import-error');
  expect(picker).not.toBeNull();
  expect(errorEl).not.toBeNull();
  const badFile = new File([], 'empty.ctd', { type: 'text/xml' });
  Object.defineProperty(picker!, 'files', { value: [badFile], configurable: true });
  picker!.dispatchEvent(new Event('change'));
  await vi.waitFor(() => expect(errorEl?.textContent ?? '').toContain('empty'));
  expect(importBtn?.disabled).toBe(true);
  modal.close();
 });

 it('sets aria-busy during import and skips DOM updates if modal closes mid-import', async () => {
  const app = App.createConfigured__({ files: {} });
  const p = new Plugin(app as never, manifest as never);
  const gate = deferred();
  vi.spyOn(p, 'importXml').mockImplementation(async () => { await gate.promise; return p.preview(xml, 'fixture.ctd'); });
  const modal = p.openImport(xml, 'fixture.ctd');
  const importBtn = Array.from(modal.contentEl.querySelectorAll('button')).find((b) => b.textContent === 'Import notes');
  importBtn!.click();
  expect(modal.contentEl.getAttribute('aria-busy')).toBe('true');
  modal.close();
  expect(modal.contentEl.getAttribute('aria-busy')).toBeNull();
  gate.resolve();
  await Promise.resolve();
  expect(modal.contentEl.querySelector('.cherrytree-import-complete')).toBeNull();
 });

 it('formats a Markdown import report with tree paths and warnings', () => {
  const app = App.createConfigured__({ files: {} });
  const p = new Plugin(app as never, manifest as never);
  const plan = p.preview(xml, 'fixture.ctd', { folder: 'Out' });
  const report = formatImportReport('fixture.ctd', plan);
  expect(report).toContain('# CherryTree import report');
  expect(report).toContain('- Source: fixture.ctd');
  expect(report).toContain('- Destination: Out');
  expect(report).toContain(`- Nodes: ${plan.tree.length}`);
  expect(report).toContain('## Tree');
  expect(report).toContain(plan.tree[0]!.path);
  if (plan.warnings.length) {
   expect(report).toContain('## Warnings');
   expect(report).toContain(plan.warnings[0]!);
  }
 });

 it('enables Copy report only with a valid plan and copies the formatted report', async () => {
  const app = App.createConfigured__({ files: {} });
  const p = new Plugin(app as never, manifest as never);
  const writeText = vi.fn(async () => undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

  const emptyModal = p.openImport();
  const emptyCopy = Array.from(emptyModal.contentEl.querySelectorAll('button')).find((b) => b.textContent === 'Copy report');
  expect(emptyCopy?.disabled).toBe(true);
  emptyModal.close();

  const modal = p.openImport(xml, 'fixture.ctd');
  const copyBtn = Array.from(modal.contentEl.querySelectorAll('button')).find((b) => b.textContent === 'Copy report');
  expect(copyBtn?.disabled).toBe(false);
  copyBtn!.click();
  await vi.waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
  expect(writeText.mock.calls[0]?.[0]).toContain('- Source: fixture.ctd');
  modal.close();
 });
});
