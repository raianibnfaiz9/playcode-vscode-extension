import * as vscode from 'vscode';
import { cleanSpaces } from './cleanSpaces';

interface Progress {
	xp: number;
	streak: number;
	lastDay: string;
}

const PROGRESS_KEY = 'playcode.progress';
const XP_PER_LEVEL = 100;

const BREAK_TIPS = [
	'Stand up and stretch your shoulders.',
	'Look at something 20 feet away for 20 seconds.',
	'Drink a glass of water.',
	'Take a short walk.',
	'Take five slow, deep breaths.',
];

function dayKey(daysAgo = 0): string {
	const date = new Date();
	date.setDate(date.getDate() - daysAgo);
	return date.toDateString();
}

export function activate(context: vscode.ExtensionContext) {
	const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left);
	let timer: NodeJS.Timeout | undefined;
	let mode: 'idle' | 'focus' | 'break' = 'idle';
	let endsAt = 0;

	const progress = () =>
		context.globalState.get<Progress>(PROGRESS_KEY, { xp: 0, streak: 0, lastDay: '' });
	const level = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

	function render() {
		if (mode === 'idle') {
			status.text = `$(play) Focus · Lv ${level(progress().xp)}`;
			status.tooltip = 'Start a focus session';
			status.command = 'playcode.startFocus';
			return;
		}
		const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
		const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
		status.text = `${mode === 'focus' ? '$(flame)' : '$(coffee)'} ${clock}`;
		status.tooltip = `Stop the ${mode}`;
		status.command = 'playcode.stop';
	}

	function stop() {
		clearInterval(timer);
		mode = 'idle';
		render();
	}

	function start(next: 'focus' | 'break') {
		clearInterval(timer);
		const config = vscode.workspace.getConfiguration('playcode');
		const minutes = config.get<number>(`${next}Minutes`, next === 'focus' ? 25 : 5);
		mode = next;
		endsAt = Date.now() + minutes * 60_000;
		timer = setInterval(() => {
			if (Date.now() < endsAt) {
				render();
			} else if (next === 'focus') {
				void finishFocus(minutes);
			} else {
				void finishBreak();
			}
		}, 1000);
		render();
	}

	async function finishFocus(minutes: number) {
		stop();
		const old = progress();
		const today = dayKey();
		let streak = 1;
		if (old.lastDay === today) {
			streak = old.streak;
		} else if (old.lastDay === dayKey(1)) {
			streak = old.streak + 1;
		}
		const xp = old.xp + Math.round(minutes);
		await context.globalState.update(PROGRESS_KEY, { xp, streak, lastDay: today });
		render();

		const levelUp = level(xp) > level(old.xp) ? ` Level up: ${level(xp)}!` : '';
		const tip = BREAK_TIPS[Math.floor(Math.random() * BREAK_TIPS.length)];
		const choice = await vscode.window.showInformationMessage(
			`Focus session done, +${Math.round(minutes)} XP.${levelUp} ${tip}`,
			'Start Break',
		);
		if (choice === 'Start Break') {
			start('break');
		}
	}

	async function finishBreak() {
		stop();
		const choice = await vscode.window.showInformationMessage('Break is over.', 'Start Focus');
		if (choice === 'Start Focus') {
			start('focus');
		}
	}

	function showProgress() {
		const { xp, streak, lastDay } = progress();
		const current = lastDay === dayKey() || lastDay === dayKey(1) ? streak : 0;
		vscode.window.showInformationMessage(
			`Level ${level(xp)} · ${xp} XP · ${XP_PER_LEVEL - (xp % XP_PER_LEVEL)} XP to next level · ${current}-day streak`,
		);
	}

	context.subscriptions.push(
		status,
		{ dispose: () => clearInterval(timer) },
		vscode.commands.registerCommand('playcode.startFocus', () => start('focus')),
		vscode.commands.registerCommand('playcode.stop', stop),
		vscode.commands.registerCommand('playcode.cleanSpaces', cleanSpaces),
		vscode.commands.registerCommand('playcode.showProgress', showProgress),
	);

	render();
	status.show();
}

export function deactivate() {}
