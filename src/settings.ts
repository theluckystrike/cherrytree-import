import { PluginSettingTab, type SettingDefinitionItem, type Setting } from 'obsidian';
import { sponsorsSettingItems, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import { DEFAULT_OPTIONS, type ImportOptions } from './convert';
import { PRO_UI } from './pro';
import type CherrytreeImportPlugin from './main';
import { helloSettingItems } from './hello/settings';

export function normalizeSettings(saved: Partial<ImportOptions> | null | undefined): ImportOptions {
	return { folder: typeof saved?.folder === 'string' && saved.folder.trim() ? saved.folder : DEFAULT_OPTIONS.folder,
		properties: typeof saved?.properties === 'boolean' ? saved.properties : false,
		indexes: typeof saved?.indexes === 'boolean' ? saved.indexes : false, subtree: '' };
}
export class CherrytreeImportSettingTab extends PluginSettingTab {
	plugin: CherrytreeImportPlugin;
	constructor(app: ConstructorParameters<typeof PluginSettingTab>[0], plugin: CherrytreeImportPlugin) { super(app, plugin); this.plugin = plugin; }
	getSettingDefinitions(): SettingDefinitionItem[] {
		// The product rows, then the "More from NoteMods" card (packages/hello).
		return [...this.productSettingDefinitions(), ...helloSettingItems()];
	}

	productSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Pro catalog value',
				visible: () => !this.plugin.pro || proNoticeKind(this.plugin.pro) === 'pitch',
				render: (setting: Setting) => {
					setting.settingEl.empty();
					renderProValueCard(setting.settingEl, {
						pluginId: 'cherrytree-import',
						surface: 'settings',
						detail: PRO_UI.proSummary,
						proFeatures: [
							'Import CherryTree node tags and creation dates as Markdown properties',
							'Generate parent index notes linking each folder subtree',
							'Import a single selected subtree instead of the full document',
						],
					});
				},
			},
			{ name: 'Destination folder', desc: 'A new folder for this import. Existing destination folders are refused.', control: { type: 'text', key: 'folder', defaultValue: DEFAULT_OPTIONS.folder } },
			...(this.plugin.pro ? sponsorsSettingItems(this.plugin.pro, PRO_UI) : []),
		];
	}
}
