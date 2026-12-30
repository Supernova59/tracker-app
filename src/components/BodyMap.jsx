import { useEffect, useRef } from 'react'
import { STANDING } from '../lib/pose3d'
import { createMannequin } from '../three/mannequin'
import { createStage, readPalette } from '../three/stage'
import { useOrbit } from '../three/useOrbit'

// Le corps en 3D, chaque muscle colorié selon son état. Un toucher choisit un muscle.
const BodyMap = ({ state, selected, onSelect, label, onFail }) => {
  const canvas = useRef(null)
  const scene = useRef(null)
  const press = useRef(null)
  const orbit = useOrbit(Math.PI / 2 - 0.35)

  useEffect(() => {
    const palette = readPalette()
    let stage
    try {
      stage = createStage(canvas.current, palette)
    } catch {
      onFail()
      return
    }
    const body = createMannequin(palette)
    body.update(STANDING)
    stage.scene.add(body.root)
    Object.assign(stage.view, { center: [0, 59, 0], tall: 62, wide: 27, rise: 0.08 })
    const stop = stage.run((seconds) => {
      stage.view.angle = orbit.step(seconds)
    })
    scene.current = { stage, body, palette }
    return () => {
      scene.current = null
      stop()
      body.dispose()
      stage.dispose()
    }
  }, [orbit, onFail])

  useEffect(() => {
    if (!scene.current) return
    const { body, palette } = scene.current
    const tones = { ready: palette.green, recovering: palette.yellow, tired: palette.main }
    // Un muscle choisi ressort : les autres pâlissent.
    body.paint((muscle) => (selected && selected !== muscle ? null : tones[state[muscle].status]))
  }, [state, selected, orbit, onFail])

  const tap = (event) => {
    const start = press.current
    press.current = null
    if (!start || !scene.current || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return
    const { stage, body } = scene.current
    const [hit] = stage.pick(event.clientX, event.clientY, [body.root])
    onSelect(hit ? body.muscleAt(hit) : null)
  }

  return (
    <div
      {...orbit.handlers}
      onPointerDown={(event) => {
        press.current = { x: event.clientX, y: event.clientY }
        orbit.handlers.onPointerDown(event)
      }}
      onPointerUp={(event) => {
        orbit.handlers.onPointerUp(event)
        tap(event)
      }}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={0}
      className="cursor-grab touch-pan-y select-none rounded-xl active:cursor-grabbing"
    >
      <canvas ref={canvas} aria-hidden="true" className="block h-[21rem] w-full" />
    </div>
  )
}

export default BodyMap
