// Dessine un geste en 3D sur fond transparent. Appelé par generer.mjs.
import '../../src/index.css'
import { MOVES } from '../../src/data/moves'
import { applyMove, frameOf } from '../../src/three/scene'
import { createMannequin } from '../../src/three/mannequin'
import { createStage, readPalette } from '../../src/three/stage'

// Les mêmes images servent en clair et en sombre : du matériel gris moyen, lisible sur les deux.
const palette = { ...readPalette(), pad: 0x6b7587, metal: 0x8a94a5, body: 0xbcc5d2 }
const stage = createStage(document.getElementById('scene'), palette, { still: true })
const body = createMannequin(palette)
stage.scene.add(body.root)

window.draw = (id) => {
  const move = MOVES[id]
  const { gear, pose } = applyMove({ stage, body, palette, move, id, t: 0.5 })
  // Cadré sur cette pose seule, pour remplir la petite image.
  Object.assign(stage.view, frameOf(move, [0.5], 28))
  stage.view.wide *= 0.88
  body.update(pose)
  gear.update(pose, 0.5)
  stage.view.angle = move.view === 'front' ? 1.05 : 0.55
  const image = stage.snapshot()
  stage.scene.remove(gear.root)
  gear.dispose()
  return image
}
window.ids = Object.keys(MOVES)
