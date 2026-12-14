/* Soft notification chime, built in — no audio file dependency.
   Two quiet sine notes. Never throws: audio may be unavailable or blocked
   (e.g. no user gesture yet), in which case the toast stays silent. */

let ctx: AudioContext | null = null

function audioContext(): AudioContext | null {
  try {
    if (ctx) return ctx
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    return ctx
  } catch {
    return null
  }
}

export function playNotificationChime(): void {
  try {
    const ac = audioContext()
    if (!ac) return
    if (ac.state === 'suspended') void ac.resume()
    const now = ac.currentTime
    const notes: Array<[number, number]> = [
      [880, 0],
      [659.25, 0.11],
    ]
    for (const [freq, at] of notes) {
      const osc = ac.createOscillator()
      const gain = ac.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, now + at)
      gain.gain.exponentialRampToValueAtTime(0.08, now + at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.22)
      osc.connect(gain)
      gain.connect(ac.destination)
      osc.start(now + at)
      osc.stop(now + at + 0.25)
    }
  } catch {
    // stay silent
  }
}
