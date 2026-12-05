export type GameMusicScene = 'main' | 'scatter'
export type GameAudioEffect = 'spin' | 'shatter' | 'scatter' | 'win' | 'lose'
export type GameAudioController = {
  enable(scene?: GameMusicScene): Promise<void>
  disable(): void
  setScene(scene: GameMusicScene): void
  play(effect: GameAudioEffect): void
  dispose(): void
}
export function getGameMusicProfile(gameId: number, scene?: GameMusicScene): {
  bpm: number
  rootMidi: number
  melody: number[]
  waveform: OscillatorType
}
export function createGameAudio(gameId: number): GameAudioController
