import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import vectors from './vectors/cherrytree-import.json';
import { DEFAULT_OPTIONS, destination, planImport, pngBytes, safeName, type ImportOptions } from '../src/convert';

for (const vector of vectors.cases) {
	it(vector.name, () => {
		const [xml, filename, options, pro] = vector.args as [string, string, Partial<ImportOptions>, boolean];
		if ('error' in vector.expected) expect(() => planImport(xml, filename, options, pro)).toThrow(vector.expected.error);
		else expect(planImport(xml, filename, options, pro)).toMatchObject(vector.expected);
	});
}
const fixture = (name: string) => readFileSync(`tests/fixtures/${name}`, 'utf8');
describe('source fixture regressions', () => {
	it('keeps the seven-node parent path and four PNG files in the local fixture', () => {
		const plan = planImport(fixture('cherry-small-fixture.ctd'));
		expect(plan.notes).toHaveLength(7);
		expect(plan.tree.find((n) => n.name === 'bbb')?.path).toBe('CherryTree import/aaa/bbb.md');
		expect(plan.attachments).toHaveLength(4);
		expect(plan.notes.find((n) => n.path.endsWith('/Images.md'))?.content.match(/!\[\[/g)).toHaveLength(4);
	});
	it('imports ten upstream nodes and expands the shared node under a distinct filename', () => {
		const plan = planImport(fixture('cherry-fixture.ctd'));
		expect(plan.notes).toHaveLength(10);
		expect(plan.notes[0]?.path).toBe('CherryTree import/йцукенгшщз.md');
		expect(plan.tree.find((n) => n.id === '10')?.name).toBe('e');
		expect(new Set(plan.notes.map((n) => n.path)).size).toBe(10);
	});
	it('imports the unmodified seven-node upstream fixture and reports non-PNG objects', () => {
		const plan = planImport(fixture('cherry-upstream.ctd'));
		expect(plan.notes).toHaveLength(7);
		expect(plan.attachments).toHaveLength(1);
		expect(plan.warnings).toContain('LaTeX sources are kept as code blocks.');
		expect(plan.notes.find((n) => n.path.endsWith('/bbb.md'))?.content).toContain('| header |');
	});
	it('creates an index with exact links to child notes', () => {
		const plan = planImport(fixture('cherry-small-fixture.ctd'), 'sample.ctd', { ...DEFAULT_OPTIONS, indexes: true }, true);
		const index = plan.notes.find((n) => n.path.endsWith('/aaa/_index.md'));
		expect(index?.content).toBe('# aaa index\n\n- [[CherryTree import/aaa/bbb|bbb]]\n- [[CherryTree import/aaa/Formatting|Formatting]]\n');
	});
	it('handles reserved filenames and forbidden path characters', () => {
		expect(safeName('a/b:c')).toBe('a-b-c');
		expect(safeName('CON')).toBe('_CON');
		expect(safeName('COM0')).toBe('_COM0');
		expect(safeName('..')).toBe('Untitled');
		expect(safeName(null as unknown as string)).toBe('Untitled');
	});
	it('strips UTF-8 BOM and normalizes CRLF line endings in XML text and tables', () => {
		const crlfXml = '\uFEFF<?xml version="1.0" encoding="UTF-8"?>\r\n<cherrytree>\r\n<node name="Win" unique_id="1" prog_lang="custom-colors"><rich_text>Line 1\r\nLine 2</rich_text><table char_offset="13"><row><cell>a\r\nb</cell></row><row><cell>Header</cell></row></table></node></cherrytree>';
		const plan = planImport(crlfXml, 'win.ctd');
		expect(plan.notes[0]?.content).not.toContain('\r');
		expect(plan.notes[0]?.content).toContain('Line 1\nLine 2');
		expect(plan.notes[0]?.content).toContain('| a<br>b |');
	});
	it('handles empty or non-finite char_offset values and invalid inputs safely', () => {
		const offsetXml = '<cherrytree><node name="Offsets" unique_id="1" prog_lang="custom-colors"><rich_text>Hello</rich_text><codebox char_offset="abc" syntax_highlighting="txt">bad</codebox><codebox char_offset="" syntax_highlighting="txt">empty</codebox></node></cherrytree>';
		const plan = planImport(offsetXml, 'offsets.ctd');
		expect(plan.notes[0]?.content).toContain('Hello');
		expect(plan.notes[0]?.content).toContain('```txt\nbad\n```');
		expect(plan.notes[0]?.content).toContain('```txt\nempty\n```');
		expect(plan.warnings.some((w) => w.includes('clamped'))).toBe(true);
		expect(() => pngBytes('')).toThrow('invalid base64');
		expect(() => pngBytes(null as unknown as string)).toThrow('invalid base64');
		expect(() => destination(null as unknown as string)).toThrow('safe names');
	});
});
