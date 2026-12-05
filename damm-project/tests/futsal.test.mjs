import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { futsalPayout, isGoal, keeperDirectionForShot } from '../src/futsalMath.js'

test('penalty direction only scores when the keeper dives elsewhere', () => {
  assert.equal(isGoal(0, 1), true)
  assert.equal(isGoal(2, 2), false)
})

test('QA controls set player keeper outcomes without overriding admin-owned outcomes', () => {
  assert.notEqual(keeperDirectionForShot(1, 0.5, 'Force Win (QA)', false), 1)
  assert.equal(keeperDirectionForShot(1, 0.5, 'Force Lose (QA)', false), 1)
  assert.equal(keeperDirectionForShot(1, 0.99, 'Force Win (QA)', true), 0)
})

test('normal penalty rounds make the keeper save more often than goals are scored', () => {
  assert.equal(keeperDirectionForShot(1, 0.64, 'Normal', false), 1)
  assert.notEqual(keeperDirectionForShot(1, 0.65, 'Normal', false), 1)
})

test('penalty rewards use score tiers and the game RTP setting', () => {
  assert.equal(futsalPayout(1000, 2, 90), 0)
  const threeGoals = futsalPayout(1000, 3, 90)
  const fourGoals = futsalPayout(1000, 4, 90)
  const fiveGoals = futsalPayout(1000, 5, 90)
  assert.ok(threeGoals > 0)
  assert.ok(fourGoals > threeGoals)
  assert.ok(fiveGoals > fourGoals)
  assert.ok(futsalPayout(1000, 5, 80) < fiveGoals)
})

test('futsal is separately categorized and routed as an arcade game', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const game = await readFile(new URL('../src/FutsalGame.tsx', import.meta.url), 'utf8')
  assert.match(app, /id:26,name:'Futsal Penalty Rush',category:'Futsal'/)
  assert.match(app, /'Slot','Arcade','Futsal'/)
  assert.match(app, /gameGroup\(g\)===category/)
  assert.match(app, /isFutsalGameId\(selected\.id\)\?<FutsalGame/)
  assert.match(game, /MAX_SHOTS = 5/)
  assert.match(game, /Futsal Penalty Rush/)
})
