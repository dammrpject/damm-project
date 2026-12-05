const SCALES = [
  [0, 2, 4, 7, 9, 12, 14],
  [0, 3, 5, 7, 10, 12, 15],
  [0, 2, 5, 7, 9, 12, 16],
  [0, 2, 3, 7, 9, 12, 14],
  [0, 4, 5, 7, 11, 12, 16],
  [0, 3, 5, 8, 10, 12, 15],
]

const WAVEFORMS = ['sine', 'triangle', 'sine', 'triangle', 'sawtooth', 'sine']

function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

export function getGameMusicProfile(gameId, scene = 'main') {
  if (!Number.isInteger(gameId) || gameId < 1 || gameId > 66) {
    throw new RangeError('gameId must be an integer between 1 and 66')
  }
  if (scene !== 'main' && scene !== 'scatter') {
    throw new RangeError('scene must be main or scatter')
  }

  const isScatter = scene === 'scatter'
  const seed = (gameId * 7919 + (isScatter ? 104729 : 0)) >>> 0
  const random = seededRandom(seed)
  const scale = SCALES[(gameId + (isScatter ? 2 : 0)) % SCALES.length]
  const rootMidi = 45 + (gameId * 7) % 24 + (isScatter ? 7 : 0)
  const melody = Array.from({ length: 16 }, (_, index) => {
    const degree = Math.floor(random() * scale.length)
    const octave = index % 8 === 7 && random() > 0.5 ? 12 : 0
    return rootMidi + scale[degree] + octave
  })

  return {
    bpm: 68 + (gameId * 17 + (isScatter ? 13 : 0)) % 49,
    rootMidi,
    melody,
    waveform: WAVEFORMS[(gameId + (isScatter ? 1 : 0)) % WAVEFORMS.length],
  }
}

const midiFrequency = midi => 440 * 2 ** ((midi - 69) / 12)

export function createGameAudio(gameId) {
  let context
  let master
  let musicTimer
  let enabled = false
  let scene = 'main'
  let step = 0

  const ensureContext = () => {
    if (context) return context
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext
    if (!AudioContextConstructor) throw new Error('Web Audio tidak didukung browser ini.')
    context = new AudioContextConstructor()
    master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)
    return context
  }

  const playTone = (midi, duration, waveform, volume, delay = 0) => {
    if (!context || !master) return
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    const start = context.currentTime + delay
    oscillator.type = waveform
    oscillator.frequency.setValueAtTime(midiFrequency(midi), start)
    envelope.gain.setValueAtTime(0.0001, start)
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.025)
    envelope.gain.setTargetAtTime(0.0001, start + duration * 0.55, Math.max(0.025, duration * 0.16))
    oscillator.connect(envelope)
    envelope.connect(master)
    oscillator.start(start)
    oscillator.stop(start + duration)
  }

  const playShatter = profile => {
    if (!context || !master) return
    const duration = 0.16
    const buffer = context.createBuffer(1, Math.floor(context.sampleRate * duration), context.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length)
    }
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const envelope = context.createGain()
    source.buffer = buffer
    filter.type = 'bandpass'
    filter.frequency.value = midiFrequency(profile.rootMidi + 24)
    filter.Q.value = 0.8 + (gameId % 7) * 0.25
    envelope.gain.setValueAtTime(0.055, context.currentTime)
    envelope.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration)
    source.connect(filter)
    filter.connect(envelope)
    envelope.connect(master)
    source.start()
    source.stop(context.currentTime + duration)
  }

  const playMusicStep = () => {
    const profile = getGameMusicProfile(gameId, scene)
    const note = profile.melody[step]
    playTone(note + 12, 0.42, profile.waveform, 0.022)
    if (step % 4 === 0) playTone(profile.rootMidi - 12, 0.62, 'sine', 0.027)
    if (step % 4 === 2) playTone(note, 0.32, 'sine', 0.012)
    step = (step + 1) % profile.melody.length
  }

  const startMusic = () => {
    if (!enabled || !context || !master) return
    if (musicTimer !== undefined) window.clearInterval(musicTimer)
    const profile = getGameMusicProfile(gameId, scene)
    step = 0
    playMusicStep()
    musicTimer = window.setInterval(playMusicStep, 30000 / profile.bpm)
  }

  const controller = {
    async enable(nextScene = 'main') {
      scene = nextScene
      enabled = true
      const audioContext = ensureContext()
      master.gain.setTargetAtTime(0.55, audioContext.currentTime, 0.08)
      await audioContext.resume()
      startMusic()
    },
    disable() {
      enabled = false
      if (musicTimer !== undefined) window.clearInterval(musicTimer)
      musicTimer = undefined
      if (context && master) master.gain.setTargetAtTime(0, context.currentTime, 0.06)
    },
    setScene(nextScene) {
      if (nextScene !== 'main' && nextScene !== 'scatter') throw new RangeError('scene must be main or scatter')
      if (scene === nextScene) return
      scene = nextScene
      if (enabled) startMusic()
    },
    play(effect) {
      if (!enabled || !context) return
      const profile = getGameMusicProfile(gameId, scene)
      if (effect === 'spin') {
        playTone(profile.rootMidi - 5, 0.1, 'triangle', 0.035)
        playTone(profile.rootMidi + 2, 0.12, 'triangle', 0.025, 0.09)
      } else if (effect === 'shatter') {
        playShatter(profile)
        playTone(profile.rootMidi + 19, 0.12, 'triangle', 0.045)
        playTone(profile.rootMidi + 7, 0.17, 'sawtooth', 0.025, 0.035)
        playTone(profile.rootMidi - 5, 0.2, 'sine', 0.018, 0.07)
      } else if (effect === 'scatter') {
        const scatterProfile = getGameMusicProfile(gameId, 'scatter')
        scatterProfile.melody.slice(0, 5).forEach((note, index) => {
          playTone(note + 12, 0.32, scatterProfile.waveform, 0.04, index * 0.11)
        })
      } else if (effect === 'win') {
        profile.melody.slice(0, 4).forEach((note, index) => {
          playTone(note + 12, 0.22, profile.waveform, 0.038, index * 0.085)
        })
      } else if (effect === 'lose') {
        playTone(profile.rootMidi + 7, 0.24, 'sine', 0.03)
        playTone(profile.rootMidi, 0.3, 'triangle', 0.022, 0.12)
      }
    },
  }

  controller.dispose = () => {
    controller.disable()
    if (context && context.state !== 'closed') void context.close()
    context = undefined
    master = undefined
  }

  return controller
}
