# CherryTree Import

Move an unencrypted CherryTree XML document into an Obsidian vault. Preview the node tree, then make Markdown notes with folders, links, tables, code, and embedded PNG images. The basic import is free and runs locally. Pro adds source properties, parent index notes, and subtree selection through GitHub Sponsors.

The input must be a `.ctd` file. A SQLite `.ctb` document needs an XML export from CherryTree first. Keep the original document as your source copy while you check the imported notes.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/cherrytree-import.gif" alt="Preview a CherryTree document and open its imported notes." width="720">

## Quick start

1. To test the import, save this text as `test.ctd` with a text editor. It is a small CherryTree XML document with two nodes:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<cherrytree>
  <node name="Projects" unique_id="1" prog_lang="custom-colors">
    <rich_text>See </rich_text>
    <rich_text link="node 2">the plan</rich_text>
    <node name="Plan" unique_id="2" prog_lang="custom-colors">
      <rich_text>Step one.</rich_text>
    </node>
  </node>
</cherrytree>
```

2. In Obsidian, run the command "Import CherryTree XML". Select `test.ctd`. The dialog shows the node tree.
3. Keep the destination folder `CherryTree import`. Select "Import notes".
4. Open `CherryTree import/Projects.md`. Its text "the plan" links to `Projects/Plan.md`.

## Features

### Preview the node tree

Select a local `.ctd` file with the import command. The dialog shows node names in tree order and counts the notes and PNG files. Read the warnings before you import, or choose Copy report to copy a Markdown summary of counts, target paths, and warnings to your clipboard. The preview can report a missing node link, an invalid image, or an attachment type that is not supported. Selecting a file prepares the preview; the Import notes button starts the vault writes.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/preview.png" alt="Seven nodes in the import preview." width="720">

### Notes in nested folders

Each node becomes a note. A parent also gives its name to a folder for its children. In the sample, `aaa.md` is the parent note and `aaa/bbb.md` is its child. Safe Cyrillic names keep their letters. Forbidden filename characters become dashes, and duplicate sibling names get a number. Shared source nodes become separate notes with the shared text.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/hierarchy.png" alt="An imported child note with a table." width="720">

### Rich text, code boxes and tables

Bold, italic, and strikethrough use Markdown markers. Underline uses an HTML `u` element because Markdown has no underline marker. Heading scales from h1 to h6 become headings. Code boxes become fenced blocks with a language label. The last row of a CherryTree table becomes the header, followed by its data rows. Colors, fonts, and alignment are not reproduced.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/formatting.png" alt="Headings, inline styles and shell code after conversion." width="720">

### Node, web and local file links

Node links use wikilinks with the imported target path and source label. Web links use Markdown links. Base64 file and folder paths become `file:` links; the plugin does not read those targets. A link to a missing or excluded node keeps its label and gives a warning. Web addresses must use HTTP or HTTPS to become links. CherryTree anchors are not kept. A link to an anchor opens the note that held the anchor, and the preview gives a warning.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/links.png" alt="An imported note with a node link and web link." width="720">

### Embedded PNG images

PNG objects become files in the destination's `attachments` folder. The note embeds those files at the source character positions. Image names contain a node id and an object number, so equal labels do not share an attachment path. PNG data with a bad signature gives a warning. LaTeX source is kept as a code block; other embedded attachment types are reported and are not saved.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/images.png" alt="Four imported PNG embeds in one note." width="720">

### Tags and creation dates (Pro)

With this option enabled, node tags become frontmatter tags and a valid creation timestamp becomes a `created` property in UTC. Nodes without those values get no empty property block. The note body uses the same conversion as the free import.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/properties.png" alt="Source tags and creation date in an imported note." width="720">

### Parent index notes (Pro)

Add an `_index.md` note inside each imported parent folder. Its links point to the immediate child notes. The original parent note remains in the import, so its source text has its own place. A node without children does not get an index.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/index.png" alt="An index note links to the child notes." width="720">

### Selected subtree (Pro)

Choose a node in the dialog to import that node and its descendants. The folder paths keep the source ancestors, even when those ancestor notes are excluded. The preview counts change to match the selection. Use Whole document to return to the complete tree.

<img src="https://raw.githubusercontent.com/theluckystrike/cherrytree-import/HEAD/docs/subtree.png" alt="A selected branch in the import preview." width="720">

## Install

For a manual install, copy `main.js`, `manifest.json`, and `styles.css` from the supplied build into `.obsidian/plugins/cherrytree-import/` in your vault. Reload Obsidian and enable CherryTree Import under Community plugins. The minimum supported public app release is 1.13.4. This repository does not claim that a community listing is live.

## Usage

Export the document from CherryTree as XML without a password. In Obsidian, run CherryTree Import: Import CherryTree XML from the command palette. Select the export, enter a new destination folder, and check the tree and warnings. Enable the Pro options if your account has Pro. Select Import notes, then open the result from the file explorer.

The destination must not exist. This rule prevents an import from merging into your existing notes. For another attempt, use a new folder name. If a write fails, the result can be partial. Check that folder before you retry. The source file is read and is not changed. The file picker can read an export from outside the vault to give the converter its XML input.

## Settings

After a minor or major update, this plugin opens one What's new tab in the background. The tab and settings card suggest other NoteMods plugins and Zovo Chat and link to notemods.com for feedback ([privacy](https://notemods.com/privacy/)). The tab sends no data. Turn the tab off in Settings.

The Destination folder setting supplies the next dialog's default path. The dialog has separate controls for properties, parent indexes, and subtree selection. If Pro is off and you select one of these controls, a notice tells you how to get Pro, with a Sponsor on GitHub button. The option stays off. A saved import option does not bypass the sponsorship check.

## FAQ

Disabling the plugin stops new import writes. A folder, image or note write already in progress can finish. Completed output stays in the destination. The stopped import reports its completed notes, PNG images and folders. Check that output, then retry with a new folder name.

Why does a `.ctb` file fail? It is a SQLite document. Export to `.ctd` with no password first. Encrypted files are outside the supported input format.

## NoteMods Pro

One sponsorship activates Pro in this plugin and across every NoteMods plugin. After 150 licenses sold, the founding tier is closed. Pick [$29 once for lifetime Pro](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time&metadata_source=cherrytree-import) before the next tier moves to $49 and then $79, or pick [$9/mo monthly](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring&metadata_source=cherrytree-import) on GitHub Sponsors and cancel anytime.

| Plan | Price | Included |
| --- | --- | --- |
| Free | $0 | Core features with no account required |
| NoteMods Pro monthly | $9/mo (cancel anytime) | All Pro features in this plugin and every NoteMods plugin |
| NoteMods Pro lifetime | $29 once (next tier $49, then $79) | All Pro features in this plugin and every NoteMods plugin with no recurring billing |

Explore the [NoteMods starter vault](https://notemods.com/starter-vault/), browse [free NoteMods tools](https://notemods.com/tools/), or use the [quick install guide](https://notemods.com/install-now/) to get set up in minutes.

## Payment, account and network

The core features are free. Pro features need a GitHub Sponsors sponsorship of theluckystrike: $9 a month or more, or $29 once. A total payment of $29 meets the payment requirement for Pro without further payment. Sign-in and the checks below still apply. Your notes stay readable and editable with or without Pro.

[One payment turns on Pro in every NoteMods plugin](https://notemods.com/pro/).

GitHub handles the payment. Sponsor at https://notemods.com/pro/go?p=cherrytree-import&s=readme. You need no account for the free features. Pro needs the GitHub account that sponsors.

Until you select "Sign in with GitHub" in the settings, CherryTree Import makes no network requests. Sign in uses the GitHub device flow. CherryTree Import sends its public client ID and the scope `read:user` to `https://github.com/login/device/code` and shows you a code. While you enter the code at https://github.com/login/device, it asks `https://github.com/login/oauth/access_token` every few seconds to check the sign-in status. The scope permits profile reads only. GitHub needs this access to show the sponsorship tier. It grants no repository scope and no write access.

After sign in, CherryTree Import sends one query to `https://api.github.com/graphql`. It checks if the signed-in account sponsors theluckystrike. It asks for the tier and the total payment to theluckystrike. The plugin reuses a successful check for 7 days. Failed checks can retry after 6 hours. Select Refresh to request an earlier check. It sends no note content, file names or other vault data, and it has no telemetry.

After a successful check, Pro can work offline for up to 14 days. Sign out or a negative sponsorship answer turns Pro off. The plugin stores the GitHub token through the secret storage API of Obsidian. It does not put the token in its saved settings or its local sponsorship data. The local storage of this device keeps your GitHub login, the tier and the time of the last check. Sign out clears the token. You can also revoke the access in your GitHub settings, under Applications.

## Support

For help, contact theluckystrike through the product's GitHub page or notemods.com. Give the plugin version, app version, warning text, and a small example that you can share. Remove private note content from that example. This project uses the MIT license. The test folder records the public CherryTree sample sources and the changes made for the local fixture.

## Community

Questions, bugs or plugin ideas? Talk to me and other Obsidian users in [Zovo Chat](https://t.me/+k2MM-BIc7SQ5OWM0) on Telegram. It has a topic for these plugins. You can also open an issue here.

## 30-second workflow quickstart

1. Export your CherryTree notebook as an unencrypted XML `.ctd` file (if you use `.ctb`, export to `.ctd` from CherryTree first).
2. Run Import CherryTree XML from the Obsidian command palette, select your `.ctd` file, and inspect the node tree and warning summary.
3. Choose a new destination folder and click Import notes to write nested Markdown notes, wikilinks, tables, code blocks, and embedded PNGs into your vault.

## Free and Pro comparison

| Feature | Free | NoteMods Pro ($29 once or $9 monthly) |
| --- | --- | --- |
| Core plugin workflow | Included | Included |
| Saved presets and Pro options | Limited | Included across all 278+ NoteMods plugins |
| Activation method | None needed | Instant GitHub sign-in with no license keys |
| Obsidian Starter Vaults | [35 free Starter Vaults](https://notemods.com/starter-vault/) | [35 free Starter Vaults](https://notemods.com/starter-vault/) |

- [Get lifetime Pro ($29 once)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time)
- [Subscribe monthly ($9/mo, cancel anytime)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring)
- [Try 60 free Obsidian browser tools](https://notemods.com/tools/)
- [Download 35 Obsidian Starter Vaults](https://notemods.com/starter-vault/)

## Need a custom Obsidian plugin for work

If your team needs a custom importer or vault workflow, [NoteMods Custom](https://notemods.com/custom/) offers a $199 tweak, a $999 sprint, and a $9,999 same-day dedicated build. For ready-made upgrades across every NoteMods plugin, [NoteMods Pro](https://notemods.com/pro/) is $9/mo monthly or $29 lifetime.
