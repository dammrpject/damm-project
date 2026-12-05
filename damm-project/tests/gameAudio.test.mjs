import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { getGameMusicProfile } from '../src/gameAudio.js'

const signature = profile => `${profile.bpm}:${profile.rootMidi}:${profile.waveform}:${profile.melody.join(',')}`

test('all 67 games have distinct main themes and distinct Scatter themes', () => {
  const mainThemes = Array.from({ length: 67 }, (_, index) => signature(getGameMusicProfile(index + 1)))
  const scatterThemes = Array.from({ length: 67 }, (_, index) => signature(getGameMusicProfile(index + 1, 'scatter')))
  assert.equal(new Set(mainThemes).size, 67)
  assert.equal(new Set(scatterThemes).size, 67)
  for (let index = 0; index < 67; index += 1) {
    assert.notEqual(mainThemes[index], scatterThemes[index])
  }
  assert.throws(() => getGameMusicProfile(0), RangeError)
  assert.throws(() => getGameMusicProfile(68), RangeError)
})

test('all game engines expose audio controls and slot Scatter switches to its own music', async () => {
  const paths = ['UniversalGameEngine.tsx', 'ArcadeGame.tsx', 'FutsalGame.tsx', 'CollectionGame.tsx', 'TradingGame.tsx']
  const sources = await Promise.all(paths.map(file => readFile(new URL(`../src/${file}`, import.meta.url), 'utf8')))
  for (const [index, source] of sources.entries()) {
    assert.match(source, /useGameAudio\(/, `${paths[index]} should use game-specific audio`)
    assert.match(source, /GameAudioControl/, `${paths[index]} should expose audio controls`)
  }
  assert.match(sources[0], /scatterMusic\?'scatter':'main'/)
  assert.match(sources[0], /'shatter'/)
  const audio = await readFile(new URL('../src/gameAudio.js', import.meta.url), 'utf8')
  assert.match(audio, /effect === 'scatter'/)
  assert.match(audio, /effect === 'shatter'/)
})
