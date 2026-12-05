import { useCallback, useEffect, useRef, useState } from 'react'
import { createGameAudio } from './gameAudio.js'
import type { GameAudioController, GameAudioEffect, GameMusicScene } from './gameAudio.js'

export function useGameAudio(gameId: number, scene: GameMusicScene = 'main') {
  const controllerRef = useRef<GameAudioController | null>(null)
  const sceneRef = useRef(scene)
  const [enabled, setEnabled] = useState(false)
  const [error, setError] = useState('')

  sceneRef.current = scene

  useEffect(() => () => {
    controllerRef.current?.dispose()
    controllerRef.current = null
  }, [gameId])

  useEffect(() => {
    if (!enabled) return
    try {
      controllerRef.current?.setScene(scene)
    } catch (audioError) {
      setError(audioError instanceof Error ? audioError.message : 'Audio tidak dapat diputar.')
      setEnabled(false)
    }
  }, [enabled, scene])

  const toggle = useCallback(() => {
    if (enabled) {
      controllerRef.current?.disable()
      setEnabled(false)
      setError('')
      return
    }
    try {
      controllerRef.current ??= createGameAudio(gameId)
      const activation = controllerRef.current.enable(sceneRef.current)
      setEnabled(true)
      void activation.then(() => {
        setError('')
      }).catch(audioError => {
        controllerRef.current?.disable()
        setEnabled(false)
        setError(audioError instanceof Error ? audioError.message : 'Audio tidak dapat diputar.')
      })
    } catch (audioError) {
      setError(audioError instanceof Error ? audioError.message : 'Audio tidak dapat diputar.')
    }
  }, [enabled, gameId])

  const play = useCallback((effect: GameAudioEffect) => {
    if (!enabled) return
    try {
      controllerRef.current?.play(effect)
    } catch (audioError) {
      setError(audioError instanceof Error ? audioError.message : 'Efek audio tidak dapat diputar.')
      controllerRef.current?.disable()
      setEnabled(false)
    }
  }, [enabled])

  return { enabled, error, toggle, play }
}
