import { useEffect, useRef } from 'react'
import { pose3d } from '../lib/pose3d'
import { createMannequin } from '../three/mannequin'
import { applyMove } from '../three/scene'
import { createStage, readPalette } from '../three/stage'
import { useOrbit } from '../three/useOrbit'

const Figure3D = ({ move, id, speed = 1, playing = true, label, onFail, className = 'aspect-[5/4] max-h-[34dvh]' }) => {
  const holder = useRef(null)
  const scene = useRef(null)
  const state = useRef({ t: 0, speed, playing, move })
  const orbit = useOrbit(move.view === 'front' ? 1.05 : 0.55)

  useEffect(() => {
    Object.assign(state.current, { speed, playing })
  }, [speed, playing])

  // La scène et le corps, une seule fois.
  useEffect(() => {
    const palette = readPalette()
    let stage
    try {
      stage = createStage(holder.current, palette)
    } catch {
      onFail?.()
      return
    }
    const body = createMannequin(palette)
    stage.scene.add(body.root)
    scene.current = { stage, body, palette, gear: null }
    const stop = stage.run((seconds) => {
      const s = state.current
      if (s.playing) s.t = (s.t + (seconds * s.speed) / (s.move.duration ?? 3.2)) % 1
      const pose = pose3d(s.move, s.t)
      body.update(pose)
      scene.current.gear?.update(pose, s.t)
      stage.view.angle = orbit.step(s.playing ? seconds : 0)
    })
    return () => {
      stop()
      scene.current = null
      body.dispose()
      stage.dispose()
    }
  }, [onFail, orbit])

  // Le geste, son matériel et ses couleurs : changent sans rouvrir la 3D.
  useEffect(() => {
    if (!scene.current) return
    const { stage, body, palette } = scene.current
    const { gear } = applyMove({ stage, body, palette, move, id })
    scene.current.gear = gear
    Object.assign(state.current, { move, t: 0 })
    return () => {
      stage.scene.remove(gear.root)
      gear.dispose()
    }
  }, [move, id, onFail, orbit])

  return (
    <div {...orbit.handlers} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={360} aria-valuenow={0} className="cursor-grab touch-pan-y select-none rounded-xl active:cursor-grabbing">
      <div ref={holder} className={`w-full ${className}`} />
    </div>
  )
}

export default Figure3D
