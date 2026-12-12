export {}

const SRC = '/audio/click2.wav'
let context: AudioContext | undefined
let bytes: Promise<ArrayBuffer> | undefined
let buffer: Promise<AudioBuffer> | undefined
let lastPlayedAt = 0

const loadBytes = () =>
	(bytes ??= fetch(SRC).then((response) => {
		if (!response.ok) throw new Error(`Unable to load hover sound: ${response.status}`)
		return response.arrayBuffer()
	}))

const loadBuffer = () => (buffer ??= loadBytes().then((data) => context!.decodeAudioData(data)))

const play = async () => {
	const now = performance.now()
	if (now - lastPlayedAt < 45) return
	lastPlayedAt = now

	// The context only exists after a click or key press.
	const audio = context
	if (audio?.state !== 'running') return

	try {
		const source = audio.createBufferSource()
		const bass = audio.createBiquadFilter()
		const treble = audio.createBiquadFilter()
		source.buffer = await loadBuffer()
		source.detune.value = (Math.random() * 2 - 1) * 600
		bass.type = 'lowshelf'
		bass.frequency.value = 250
		bass.gain.value = 6
		treble.type = 'highshelf'
		treble.frequency.value = 4000
		treble.gain.value = -10
		source.connect(bass).connect(treble).connect(audio.destination)
		source.start()
	} catch (error) {
		console.warn(error)
	}
}

const arm = () => {
	context ??= new AudioContext()
	void context.resume().then(loadBuffer).catch(() => {})
}

document.addEventListener('pointerover', (event) => {
	if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
	const target = event.target.closest('a[href], button:not([disabled]), [role="button"]')
	if (target && !target.contains(event.relatedTarget as Node | null)) void play()
})

document.addEventListener('pointerdown', arm, { once: true, capture: true })
document.addEventListener('keydown', arm, { once: true, capture: true })

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
	const prefetch = () => void loadBytes().catch(() => {})
	if ('requestIdleCallback' in window) requestIdleCallback(prefetch)
	else setTimeout(prefetch, 1000)
}
