// Hovering a grid tile lays vellum over everything else: colored on the
// home page, plain paper on about. A hole keeps the tile on top.
const grid = document.querySelector<HTMLElement>(".gallery-grid");
const column = document.querySelector<HTMLElement>("main .content");

if (grid && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
	const root = document.documentElement;
	const vellum = ["vellum vellum-blur", "vellum vellum-color"].map((className) => {
		const layer = document.createElement("div");
		layer.className = className;
		layer.setAttribute("aria-hidden", "true");
		document.body.append(layer);
		return layer;
	});

	// The description sits in the text column, level with the tile's bottom.
	const description = document.createElement("p");
	description.className = "vellum-description";
	description.setAttribute("aria-hidden", "true");
	document.body.append(description);

	let hovered: HTMLElement | null = null;

	const place = () => {
		if (!hovered) return;
		const { left, top, right, bottom } = hovered.getBoundingClientRect();
		const hole = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}px ${top}px, ${left}px ${bottom}px, ${right}px ${bottom}px, ${right}px ${top}px, ${left}px ${top}px)`;
		for (const layer of vellum) layer.style.clipPath = hole;
		const area = column?.getBoundingClientRect();
		if (!area) return;
		description.style.left = `${area.left}px`;
		description.style.width = `${area.width}px`;
		const lowest = innerHeight - description.offsetHeight - area.top;
		const level = bottom - description.offsetHeight;
		description.style.top = `${Math.max(area.top, Math.min(level, lowest))}px`;
	};

	const tiles = [...grid.children] as HTMLElement[];
	let auto = 0;

	const show = (tile: HTMLElement) => {
		hovered?.classList.remove("vellum-top");
		tile.classList.add("vellum-top");
		hovered = tile;
		description.textContent = tile.querySelector(".gallery-item-tooltip")?.textContent?.trim() ?? "";
		root.setAttribute("data-tint", tile.dataset.tint ?? "paper");
		place();
	};

	const clear = () => {
		hovered?.classList.remove("vellum-top");
		hovered = null;
		root.removeAttribute("data-tint");
	};

	for (const tile of tiles) {
		tile.addEventListener("mouseenter", () => {
			if (!auto) show(tile);
		});
	}

	// Gaps between tiles keep the vellum; leaving the grid clears it.
	grid.addEventListener("mouseleave", () => {
		if (!auto) clear();
	});

	// (S) Scroll drifts down the grid; the tile at mid-screen takes the vellum.
	const button = document.querySelector<HTMLButtonElement>(".scroll-toggle");
	const gallery = grid.closest<HTMLElement>(".projects-gallery");
	const SPEED = 0.06;
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

	const centered = () => {
		const middle = innerHeight / 2;
		let best = tiles[0];
		let distance = Infinity;
		for (const tile of tiles) {
			const rect = tile.getBoundingClientRect();
			const gap = Math.abs(rect.top + rect.height / 2 - middle);
			if (gap < distance) [best, distance] = [tile, gap];
		}
		return best;
	};

	const setAuto = (on: boolean) => {
		if (!gallery || !button) return;
		button.setAttribute("aria-pressed", String(on));
		if (!on) {
			cancelAnimationFrame(auto);
			clearInterval(auto);
			auto = 0;
			clear();
			return;
		}
		const end = () => gallery.scrollTop + gallery.clientHeight >= gallery.scrollHeight - 1;
		if (reduced.matches) {
			// Without motion, jump a tile at a time.
			const jump = () => {
				const next = tiles[(tiles.indexOf(hovered ?? tiles[tiles.length - 1]) + 1) % tiles.length];
				next.scrollIntoView({ block: "center" });
				show(next);
			};
			jump();
			auto = window.setInterval(jump, 3000);
			return;
		}
		let position = gallery.scrollTop;
		let last = 0;
		const step = (time: number) => {
			if (last) position += (time - last) * SPEED;
			last = time;
			if (end()) position = 0;
			gallery.scrollTop = position;
			const tile = centered();
			if (tile !== hovered) show(tile);
			else place();
			auto = requestAnimationFrame(step);
		};
		auto = requestAnimationFrame(step);
	};

	button?.addEventListener("click", () => setAuto(!auto));
	// Scrolling by hand takes back control.
	gallery?.addEventListener("wheel", () => auto && setAuto(false), { passive: true });
	document.addEventListener("keydown", (event) => {
		if (!button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.repeat) return;
		const target = event.target as HTMLElement | null;
		if (target?.isContentEditable || target?.closest?.("input, textarea, select")) return;
		if (event.key.toLowerCase() === "s") setAuto(!auto);
	});
	document.addEventListener("scroll", place, { capture: true, passive: true });
	window.addEventListener("resize", place);
}
