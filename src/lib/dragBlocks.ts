const BLOCKS = ".content > :not(.about-bio, .drag-hole), .about-bio > :not(.drag-hole)";
const THRESHOLD = 4;

let layer: HTMLElement | null = null;
let stack = 1;

// Lifts a block out of its column, leaving a hole so nothing reflows.
const float = (block: HTMLElement) => {
	if (layer && block.parentElement === layer) return;
	const rect = block.getBoundingClientRect();
	const style = getComputedStyle(block);
	const hole = document.createElement("div");
	hole.className = "drag-hole";
	hole.setAttribute("aria-hidden", "true");
	hole.style.height = `${rect.height}px`;
	hole.style.marginTop = style.marginTop;
	hole.style.marginBottom = style.marginBottom;
	block.replaceWith(hole);
	if (!layer) {
		layer = document.createElement("div");
		layer.className = "content drag-layer";
		(hole.closest("main") ?? document.body).append(layer);
	}
	Object.assign(block.style, {
		left: `${rect.left}px`,
		top: `${rect.top}px`,
		width: `${rect.width}px`,
		margin: "0",
	});
	layer.append(block);
};

document.addEventListener("pointerdown", (event) => {
	if (event.pointerType !== "mouse" || event.button !== 0) return;
	if (!(event.target instanceof Element)) return;
	if (event.target.closest("input, textarea, select")) return;
	const block = event.target.closest<HTMLElement>(BLOCKS);
	if (!block) return;

	const startX = event.clientX;
	const startY = event.clientY;
	let origin: { left: number; top: number } | null = null;

	const move = (e: PointerEvent) => {
		if (!origin) {
			if (Math.hypot(e.clientX - startX, e.clientY - startY) < THRESHOLD) return;
			float(block);
			block.style.zIndex = String(++stack);
			origin = { left: parseFloat(block.style.left), top: parseFloat(block.style.top) };
			document.documentElement.classList.add("is-dragging");
			getSelection()?.removeAllRanges();
		}
		block.style.left = `${origin.left + e.clientX - startX}px`;
		block.style.top = `${origin.top + e.clientY - startY}px`;
	};

	const end = () => {
		window.removeEventListener("pointermove", move);
		window.removeEventListener("pointerup", end);
		window.removeEventListener("pointercancel", end);
		if (!origin) return;
		document.documentElement.classList.remove("is-dragging");
		// A drag that ends on a link should not follow it.
		const swallow = (e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
		};
		window.addEventListener("click", swallow, { capture: true, once: true });
		setTimeout(() => window.removeEventListener("click", swallow, { capture: true }));
	};

	window.addEventListener("pointermove", move);
	window.addEventListener("pointerup", end);
	window.addEventListener("pointercancel", end);
});

// Native link and image dragging would steal the pointer.
document.addEventListener("dragstart", (event) => {
	if (event.target instanceof Element && event.target.closest(BLOCKS)) event.preventDefault();
});

// Measures the page grid: column edges and the line height.
const measureGrid = () => {
	const main = document.querySelector("main");
	if (!main) return null;
	const style = getComputedStyle(main);
	const cols = style.gridTemplateColumns.split(" ").map(parseFloat);
	const probe = document.createElement("div");
	probe.style.height = "var(--line)";
	main.append(probe);
	const line = probe.getBoundingClientRect().height;
	probe.remove();
	const rect = main.getBoundingClientRect();
	return {
		left: rect.left + parseFloat(style.paddingLeft),
		top: rect.top + parseFloat(style.paddingTop),
		bottom: rect.top + rect.height - parseFloat(style.paddingBottom),
		col: cols[0],
		count: cols.length,
		gap: parseFloat(style.columnGap),
		line,
	};
};

let hintTimer = 0;

const showHint = () => {
	const hint = document.querySelector<HTMLElement>(".randomize-hint");
	if (!hint) return;
	hint.hidden = false;
	clearTimeout(hintTimer);
	hintTimer = window.setTimeout(() => (hint.hidden = true), 4000);
};

// Scatters every block onto random grid cells. A reload restores the page.
const randomize = () => {
	const grid = measureGrid();
	if (!grid) return;
	const step = grid.col + grid.gap;
	const rand = (n: number) => Math.floor(Math.random() * (Math.max(0, n) + 1));
	// The layer is a .content too, so floated blocks match BLOCKS.
	for (const block of document.querySelectorAll<HTMLElement>(BLOCKS)) {
		float(block);
		const span = Math.min(grid.count, Math.max(1, Math.round((block.offsetWidth + grid.gap) / step)));
		block.style.width = `${span * step - grid.gap}px`;
		const rows = Math.floor((grid.bottom - grid.top - block.offsetHeight) / grid.line);
		block.style.left = `${grid.left + rand(grid.count - span) * step}px`;
		block.style.top = `${grid.top + rand(rows) * grid.line}px`;
		block.style.zIndex = String(++stack);
	}
	showHint();
};

document.querySelector(".randomize-toggle")?.addEventListener("click", randomize);

document.addEventListener("keydown", (event) => {
	if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.repeat) return;
	const target = event.target as HTMLElement | null;
	if (target?.isContentEditable || target?.closest?.("input, textarea, select")) return;
	if (event.key.toLowerCase() === "r" && document.querySelector(".randomize-toggle")) randomize();
});
