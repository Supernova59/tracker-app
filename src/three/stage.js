import {
  AmbientLight, DirectionalLight, HemisphereLight, Mesh, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShadowMaterial, Vector2, WebGLRenderer,
} from 'three'
import { guard3d } from './guard'
import { createMeter, currentQuality } from './quality'

const cssColor = (name) => {
  const [r, g, b] = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim().split(' ').map(Number)
  return (r << 16) | (g << 8) | b
}

// Couleurs de la scène, reprises du thème de l'app.
export const readPalette = () => {
  const dark = document.documentElement.classList.contains('dark')
  return {
    body: dark ? 0xaab4c4 : 0xccd3dd,
    dark,
    metal: dark ? 0x8d97a8 : 0x7b8596,
    pad: dark ? 0x5d687c : 0x39414f,
    plate: cssColor('blue'),
    main: cssColor('red'),
    helper: dark ? 0xc98791 : 0xeea3ab,
    yellow: cssColor('yellow'),
    green: cssColor('green'),
  }
}

// Scène avec lumière, ombre au sol, caméra qui tourne autour du sujet.
// Lève une erreur si le téléphone ne sait pas afficher la 3D.
// still : pour une image fixe, toujours au plus beau.
export const createStage = (container, palette, { still = false } = {}) => {
  const settled = guard3d()
  // Une toile neuve à chaque fois : celle d'avant perd son accès à la carte graphique en se fermant.
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'block h-full w-full'
  let renderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: still })
  } catch (error) {
    settled()
    throw error
  }
  container.append(canvas)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap

  const scene = new Scene()
  scene.add(new AmbientLight(0xffffff, 0.55), new HemisphereLight(0xffffff, 0x7d8798, 1.1))
  const sun = new DirectionalLight(0xffffff, 2.3)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.6
  Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 420 })
  scene.add(sun, sun.target)

  // Sol invisible : on n'en voit que l'ombre.
  const floorMaterial = new ShadowMaterial({ opacity: palette.dark ? 0.45 : 0.2 })
  const floor = new Mesh(new PlaneGeometry(700, 700), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const applyQuality = () => {
    const { ratio, shadow } = still ? { ratio: 1, shadow: 1024 } : currentQuality()
    renderer.setPixelRatio(still ? ratio : Math.min(window.devicePixelRatio, ratio))
    sun.castShadow = shadow > 0
    if (!shadow) return
    sun.shadow.mapSize.set(shadow, shadow)
    // La carte d'ombre déjà créée garde son ancienne taille : on la refait.
    sun.shadow.map?.dispose()
    sun.shadow.map = null
  }
  applyQuality()

  const camera = new PerspectiveCamera(26, 1, 10, 1200)
  // tall et wide : demi-hauteur du sujet, et rayon autour de son axe vertical.
  const view = { center: [0, 60, 0], tall: 62, wide: 30, angle: 0, rise: 0.14 }

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  const render = () => {
    // Recul nécessaire pour que le sujet tienne en hauteur comme en largeur, sous tous les angles.
    const slope = Math.tan((camera.fov * Math.PI) / 360)
    const distance = Math.max(view.tall / slope, view.wide / (slope * camera.aspect)) + view.wide * 0.55
    const [x, y, z] = view.center
    const flat = Math.cos(view.rise) * distance
    camera.position.set(x + Math.sin(view.angle) * flat, y + Math.sin(view.rise) * distance, z + Math.cos(view.angle) * flat)
    camera.lookAt(x, y, z)
    // La lumière suit la caméra : le côté regardé reste toujours éclairé.
    const light = view.angle - 0.7
    sun.position.set(x + Math.sin(light) * 95, y + 210, z + Math.cos(light) * 95)
    sun.target.position.set(x, y, z)
    floor.position.set(x, 0, z)
    renderer.render(scene, camera)
  }

  // Changer la taille efface la toile : on redessine aussitôt, sinon une image coupée peut s'afficher.
  const redraw = () => {
    resize()
    render()
  }

  // Boucle d'affichage. S'arrête quand la scène sort de l'écran, pour ménager la batterie.
  const run = (step) => {
    let frame = 0
    let last = 0
    const tooSlow = createMeter()
    const tick = (now) => {
      // Derrière une fenêtre ouverte, la scène se fige : inutile d'user la batterie.
      if (!canvas.closest('[inert]')) {
        step(Math.min(0.1, (now - last) / 1000))
        render()
        if (tooSlow(now - last)) {
          applyQuality()
          redraw()
        }
      }
      last = now
      frame = requestAnimationFrame(tick)
    }
    const start = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const pause = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const size = new ResizeObserver(redraw)
    size.observe(canvas)
    const visible = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : pause()))
    visible.observe(canvas)
    resize()
    return () => {
      pause()
      size.disconnect()
      visible.disconnect()
    }
  }

  // Une image de la scène, telle quelle.
  const snapshot = () => {
    resize()
    render()
    return canvas.toDataURL('image/webp', 0.86)
  }

  const ray = new Raycaster()
  const pick = (clientX, clientY, targets) => {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2), camera)
    return ray.intersectObjects(targets, true)
  }

  const dispose = () => {
    settled()
    floor.geometry.dispose()
    floorMaterial.dispose()
    renderer.dispose()
    // Sans ça, chaque 3D fermée garde sa mémoire graphique jusqu'au prochain grand ménage du navigateur.
    renderer.forceContextLoss()
    canvas.remove()
  }
  return { scene, view, run, snapshot, pick, dispose }
}
