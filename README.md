# playcode

Keep your code tidy and take regular breaks while you work.

## Remove extra spaces

Run **Playcode: Remove Extra Spaces** from the Command Palette or the editor's right-click menu. It cleans the whole file, or only the lines you select.

- Removes spaces and tabs at the ends of lines (kept in Markdown files).
- Collapses repeated blank lines into one.
- Removes blank lines at the start and end of the file.

Indentation and spacing within a line stay as they are. Blank lines and trailing spaces inside multi-line strings are also cleaned, so check files where those matter.

## Focus timer

Click **Focus** in the status bar to start a session. Finished sessions earn 1 XP per minute and build a daily streak, and you can start a break afterwards. Closing or reloading VS Code ends the running timer.

Commands:

- **Playcode: Start Focus Session**
- **Playcode: Stop Timer**
- **Playcode: Show My Progress**

## Settings

| Setting | Default | Meaning |
| --- | --- | --- |
| `playcode.focusMinutes` | 25 | Length of a focus session in minutes |
| `playcode.breakMinutes` | 5 | Length of a break in minutes |
"# playcode-vscode-extension" 
