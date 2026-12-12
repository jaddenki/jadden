export {};

const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 769px)');
const autoplay = () => !reducedMotion.matches && !connection?.saveData;

for (const gallery of document.querySelectorAll<HTMLElement>('.projects-gallery')) {
	const videos = [...gallery.querySelectorAll<HTMLVideoElement>('video[data-src]')];
	const nearby = new Set<HTMLVideoElement>();
	const visible = new Set<HTMLVideoElement>();
	const clicked = new Set<HTMLVideoElement>();
	const tileOf = (video: HTMLVideoElement) => video.closest<HTMLElement>('.gallery-video-tile')!;

	const shouldPlay = (video: HTMLVideoElement) =>
		visible.has(video) && !document.hidden && (clicked.has(video) || autoplay());

	const load = (video: HTMLVideoElement) => {
		if (video.hasAttribute('src')) return;
		video.muted = true;
		video.preload = 'metadata';
		video.src = video.dataset.src!;
		video.load();
	};

	const updateControl = (video: HTMLVideoElement) => {
		const tile = tileOf(video);
		tile.dataset.playing = String(!video.paused);
		tile.setAttribute('aria-label', video.paused ? `Play ${tile.dataset.videoLabel}` : tile.dataset.videoLabel!);
	};

	const sync = (video: HTMLVideoElement) => {
		if (shouldPlay(video)) {
			load(video);
			if (video.paused) video.play().catch(() => updateControl(video));
		} else {
			video.pause();
			if (nearby.has(video) && autoplay() && !document.hidden) load(video);
		}
	};
	const syncAll = () => videos.forEach(sync);

	for (const video of videos) {
		const tile = tileOf(video);
		video.addEventListener('playing', () => {
			// A pending play can resolve after the tile left view.
			if (!shouldPlay(video)) video.pause();
			else tile.dataset.hasPlayed = 'true';
			updateControl(video);
		});
		video.addEventListener('pause', () => updateControl(video));
		video.addEventListener('error', () => {
			video.pause();
			delete tile.dataset.hasPlayed;
			updateControl(video);
		});
		// Clicks start a paused video, never pause one.
		tile.addEventListener('click', () => {
			if (!video.paused) return;
			clicked.add(video);
			sync(video);
		});
	}

	const watch = (set: Set<HTMLVideoElement>, test: (entry: IntersectionObserverEntry) => boolean, options: IntersectionObserverInit) => {
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				const video = entry.target as HTMLVideoElement;
				if (test(entry)) set.add(video);
				else set.delete(video);
				sync(video);
			}
		}, options);
		for (const video of videos) observer.observe(video);
		return observer;
	};

	watch(visible, (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.1, { threshold: [0, 0.1] });

	let preload: IntersectionObserver | undefined;
	const watchNearby = () => {
		preload?.disconnect();
		nearby.clear();
		// Desktop scrolls inside the gallery; mobile scrolls the document.
		preload = watch(nearby, (entry) => entry.isIntersecting, { root: desktop.matches ? gallery : null, rootMargin: '300px 0px' });
	};
	watchNearby();
	desktop.addEventListener('change', watchNearby);

	const onPreferenceChange = () => {
		clicked.clear();
		syncAll();
	};
	reducedMotion.addEventListener('change', onPreferenceChange);
	connection?.addEventListener('change', onPreferenceChange);
	document.addEventListener('visibilitychange', syncAll);
	window.addEventListener('pageshow', syncAll);
}
