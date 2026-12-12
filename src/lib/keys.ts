// Keys arrive as "g" or "mod+k". Ignored while typing.
export const onKey = (handler: (key: string, event: KeyboardEvent) => void) =>
	document.addEventListener("keydown", (event) => {
		if (event.altKey || event.shiftKey || event.repeat) return;
		const target = event.target as HTMLElement | null;
		if (target?.isContentEditable || target?.closest?.("input, textarea, select")) return;
		handler((event.metaKey || event.ctrlKey ? "mod+" : "") + event.key.toLowerCase(), event);
	});

// A key clicks whatever declares it in aria-keyshortcuts.
onKey((key, event) => {
	const shortcut = CSS.escape(key.replace("mod+", "Meta+"));
	const target = document.querySelector<HTMLElement>(`[aria-keyshortcuts="${shortcut}" i]`);
	if (!target) return;
	event.preventDefault();
	target.click();
});

if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
	for (const kbd of document.querySelectorAll("kbd")) kbd.textContent = kbd.textContent!.replace("⌘", "Ctrl ");
}

// Buttons flip data-{name} on the root, remembered in storage.
export const bindToggle = (name: string, storage: Storage, selector: string) => {
	const root = document.documentElement;
	const buttons = document.querySelectorAll(selector);
	const set = (on: boolean) => {
		root.toggleAttribute(`data-${name}`, on);
		for (const button of buttons) button.setAttribute("aria-pressed", String(on));
		try {
			if (on) storage.setItem(name, "1");
			else storage.removeItem(name);
		} catch {}
	};
	try {
		if (storage.getItem(name)) set(true);
	} catch {}
	for (const button of buttons) button.addEventListener("click", () => set(!root.hasAttribute(`data-${name}`)));
};
