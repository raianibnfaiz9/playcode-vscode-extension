import * as vscode from 'vscode';

// Removes trailing spaces and extra blank lines, in the selection or the whole file.
export async function cleanSpaces() {
	const editor = vscode.window.activeTextEditor;
	if (!editor) {
		vscode.window.showInformationMessage('Open a file first.');
		return;
	}

	const { document, selection } = editor;
	let first = 0;
	let last = document.lineCount - 1;
	if (!selection.isEmpty) {
		first = selection.start.line;
		// A selection ending at the start of a line does not include that line.
		last = selection.end.character === 0 ? selection.end.line - 1 : selection.end.line;
	}

	let lastContent = document.lineCount - 1;
	while (lastContent >= 0 && document.lineAt(lastContent).isEmptyOrWhitespace) {
		lastContent--;
	}

	// In Markdown, two trailing spaces mean a line break, so keep them.
	const keepTrailing = document.languageId === 'markdown';
	let removedLines = 0;
	let trimmedLines = 0;

	const changed = await editor.edit((edit) => {
		for (let i = first; i <= last; i++) {
			const line = document.lineAt(i);
			const extraBlank =
				line.isEmptyOrWhitespace &&
				i < document.lineCount - 1 &&
				(i === 0 || i > lastContent || document.lineAt(i - 1).isEmptyOrWhitespace);

			if (extraBlank) {
				edit.delete(line.rangeIncludingLineBreak);
				removedLines++;
				continue;
			}

			const length = line.text.trimEnd().length;
			if (!keepTrailing && length < line.text.length) {
				edit.delete(new vscode.Range(i, length, i, line.text.length));
				trimmedLines++;
			}
		}
	});

	vscode.window.showInformationMessage(
		changed
			? `Removed ${removedLines} blank line(s) and trimmed ${trimmedLines} line(s).`
			: 'Could not clean this file.',
	);
}
