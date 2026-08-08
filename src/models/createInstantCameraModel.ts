import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * Procedural retro instant camera, reconstructed in code from a single 3/4
 * studio reference photo (public/instant-camera-reference.webp).
 *
 * Detail inventory from the reference (each maps to a named node below):
 *  1. Cream rounded-slab body in three zones: top plate, mid band, film base
 *  2. Black pebbled leatherette wrap around the mid band (canvas bump texture)
 *  3. Large centered matte-black lens barrel with a thin silver accent ring,
 *     stepped concentric recesses and a dark glossy glass element
 *  4. Square dark optical viewfinder window, top-left of the front face
 *  5. Ribbed rectangular flash panel in a dark bezel, top-right front
 *  6. Round red shutter button on the top plate, left of center
 *  7. Thin dark film-ejection slot spanning most of the base front
 *  8. Small dark strap lug on the right side panel
 *
 * Primitives + generated canvas textures only — no imported meshes or GLBs.
 */

export interface InstantCameraOptions {
  /** Uniform world scale (default 1) */
  scale?: number
}

// ---- proportions measured against the reference (body width = 1.6) ----
const BODY_W = 1.6
const BODY_H = 1.06
const BODY_D = 0.84
const BODY_R = 0.075 // corner radius read from the soft bevels

const BASE_H = 0.34 // cream film base, slightly proud of the body
const BAND_H = 0.46 // leatherette band height

const LENS_RADIUS = 0.315 // ~55% of body height in the photo
const LENS_PROTRUSION = 0.24

// ---- palette sampled from the reference ----
const CREAM = 0xe9e5db
const BARREL_BLACK = 0x111111
const GLASS_BLACK = 0x05060a
const SILVER = 0xd8d8d8
const BUTTON_RED = 0xb5271d
const FLASH_SILVER = 0xcfd2d4

/** Deterministic PRNG so the leatherette grain is identical on every load. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Pebbled leatherette: seeded speckle canvas used as color + bump map. */
function makeLeatheretteTexture(): {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
} {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#161616'
  ctx.fillRect(0, 0, size, size)

  const rand = mulberry32(1972)
  for (let i = 0; i < 2600; i++) {
    const x = rand() * size
    const y = rand() * size
    const r = 0.6 + rand() * 1.7
    const shade = 22 + Math.floor(rand() * 26)
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(3, 1.2)

  const bumpMap = new THREE.CanvasTexture(canvas)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(3, 1.2)

  return { map, bumpMap }
}

/** Vertical-rib fresnel pattern for the flash lens. */
function makeFlashRibTexture(): THREE.CanvasTexture {
  const w = 128
  const h = 64
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  const ribs = 14
  const ribW = w / ribs
  for (let i = 0; i < ribs; i++) {
    const g = ctx.createLinearGradient(i * ribW, 0, (i + 1) * ribW, 0)
    g.addColorStop(0, '#9fa3a6')
    g.addColorStop(0.5, '#e8eaec')
    g.addColorStop(1, '#8b8f92')
    ctx.fillStyle = g
    ctx.fillRect(i * ribW, 0, ribW + 1, h)
  }
  // faint horizontal separations, echoing the fresnel grid in the photo
  ctx.fillStyle = 'rgba(90,94,97,0.55)'
  for (let y = h / 4; y < h; y += h / 4) {
    ctx.fillRect(0, y - 0.5, w, 1)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeCreamMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: CREAM,
    roughness: 0.42,
    metalness: 0.02,
  })
}

export function createInstantCameraModel(
  options: InstantCameraOptions = {},
): THREE.Group {
  const scale = options.scale ?? 1
  const root = new THREE.Group()
  root.name = 'InstantCamera'

  const creamMat = makeCreamMaterial()
  const { map: leatherMap, bumpMap: leatherBump } = makeLeatheretteTexture()
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: leatherMap,
    bumpMap: leatherBump,
    bumpScale: 0.35,
    roughness: 0.88,
    metalness: 0,
  })
  const barrelMat = new THREE.MeshStandardMaterial({
    color: BARREL_BLACK,
    roughness: 0.52,
    metalness: 0.05,
  })
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: GLASS_BLACK,
    roughness: 0.08,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.4,
  })
  const silverMat = new THREE.MeshStandardMaterial({
    color: SILVER,
    roughness: 0.28,
    metalness: 0.9,
  })
  const buttonMat = new THREE.MeshStandardMaterial({
    color: BUTTON_RED,
    roughness: 0.38,
    metalness: 0,
  })
  const flashMat = new THREE.MeshStandardMaterial({
    color: FLASH_SILVER,
    map: makeFlashRibTexture(),
    roughness: 0.22,
    metalness: 0.35,
  })

  // ---- pass 1: blockout — body zones read straight off the photo ----

  // main slab (top cream section + core the band wraps around)
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(BODY_W, BODY_H, BODY_D, 5, BODY_R),
    creamMat,
  )
  body.name = 'Body'
  body.position.y = BASE_H * 0.35
  root.add(body)

  // film base: slightly wider and deeper than the body, own soft bevel
  const base = new THREE.Mesh(
    new RoundedBoxGeometry(BODY_W + 0.06, BASE_H, BODY_D + 0.05, 5, 0.06),
    creamMat,
  )
  base.name = 'FilmBase'
  base.position.y = body.position.y - BODY_H / 2 - BASE_H / 2 + 0.09
  root.add(base)

  // leatherette band, slightly proud of the body on all four sides
  const band = new THREE.Mesh(
    new RoundedBoxGeometry(BODY_W + 0.035, BAND_H, BODY_D + 0.035, 4, 0.05),
    leatherMat,
  )
  band.name = 'LeatheretteBand'
  band.position.y = body.position.y - BODY_H / 2 + BAND_H / 2 + 0.16
  root.add(band)

  const frontZ = BODY_D / 2 + 0.0175 // band front face

  // ---- pass 2: form — the six identity-defining features ----

  // lens assembly, centered on the band
  const lens = new THREE.Group()
  lens.name = 'LensAssembly'
  lens.position.set(0, band.position.y + 0.02, frontZ)
  root.add(lens)

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(LENS_RADIUS, LENS_RADIUS * 1.02, LENS_PROTRUSION, 48),
    barrelMat,
  )
  barrel.name = 'LensBarrel'
  barrel.rotation.x = Math.PI / 2
  barrel.position.z = LENS_PROTRUSION / 2
  lens.add(barrel)

  const frontFaceZ = LENS_PROTRUSION + 0.001

  // thin silver accent ring just inside the barrel rim
  const accentRing = new THREE.Mesh(
    new THREE.TorusGeometry(LENS_RADIUS * 0.82, 0.014, 12, 64),
    silverMat,
  )
  accentRing.name = 'SilverRing'
  accentRing.position.z = frontFaceZ + 0.004
  lens.add(accentRing)

  // stepped concentric recesses reading inward: rim plate -> step -> glass
  const rimPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(LENS_RADIUS * 0.8, LENS_RADIUS * 0.8, 0.02, 48),
    barrelMat,
  )
  rimPlate.rotation.x = Math.PI / 2
  rimPlate.position.z = frontFaceZ - 0.015
  lens.add(rimPlate)

  const step = new THREE.Mesh(
    new THREE.CylinderGeometry(LENS_RADIUS * 0.56, LENS_RADIUS * 0.62, 0.06, 48),
    barrelMat,
  )
  step.name = 'LensStep'
  step.rotation.x = Math.PI / 2
  step.position.z = frontFaceZ + 0.02
  lens.add(step)

  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(LENS_RADIUS * 0.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.6),
    glassMat,
  )
  glass.name = 'LensGlass'
  glass.rotation.x = Math.PI / 2
  glass.position.z = frontFaceZ - 0.06
  lens.add(glass)

  // viewfinder: dark bezel + recessed glass, top-left front
  const finder = new THREE.Group()
  finder.name = 'Viewfinder'
  finder.position.set(-0.5, body.position.y + 0.3, BODY_D / 2)
  root.add(finder)

  const finderBezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.27, 0.23, 0.05, 3, 0.025),
    barrelMat,
  )
  finderBezel.position.z = 0.005
  finder.add(finderBezel)

  const finderGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.02, 32),
    glassMat,
  )
  finderGlass.rotation.x = Math.PI / 2
  finderGlass.position.z = 0.028
  finder.add(finderGlass)

  // flash: dark bezel framing a ribbed silver panel, top-right front
  const flash = new THREE.Group()
  flash.name = 'Flash'
  flash.position.set(0.46, body.position.y + 0.29, BODY_D / 2)
  root.add(flash)

  const flashBezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.4, 0.27, 0.05, 3, 0.02),
    barrelMat,
  )
  flashBezel.position.z = 0.005
  flash.add(flashBezel)

  const flashPanel = new THREE.Mesh(
    new RoundedBoxGeometry(0.35, 0.22, 0.03, 3, 0.012),
    flashMat,
  )
  flashPanel.name = 'FlashPanel'
  flashPanel.position.z = 0.025
  flash.add(flashPanel)

  // red shutter button on the top plate, left of center
  const buttonY = body.position.y + BODY_H / 2
  const buttonBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.02, 32),
    creamMat,
  )
  buttonBase.position.set(-0.42, buttonY + 0.005, 0.06)
  root.add(buttonBase)

  const button = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.075, 0.045, 32),
    buttonMat,
  )
  button.name = 'ShutterButton'
  button.position.set(-0.42, buttonY + 0.033, 0.06)
  root.add(button)

  // film-ejection slot spanning the base front
  const slotRecess = new THREE.Mesh(
    new RoundedBoxGeometry(BODY_W * 0.82, 0.075, 0.03, 2, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x3a3833, roughness: 0.7 }),
  )
  slotRecess.name = 'FilmSlotRecess'
  slotRecess.position.set(0, base.position.y + 0.02, (BODY_D + 0.05) / 2)
  root.add(slotRecess)

  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(BODY_W * 0.78, 0.028, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.9 }),
  )
  slot.name = 'FilmSlot'
  slot.position.set(0, base.position.y + 0.02, (BODY_D + 0.05) / 2 + 0.004)
  root.add(slot)

  // strap lug on the right side panel
  const lug = new THREE.Mesh(
    new RoundedBoxGeometry(0.045, 0.1, 0.07, 2, 0.015),
    barrelMat,
  )
  lug.name = 'StrapLug'
  lug.position.set(BODY_W / 2 + 0.03, body.position.y + 0.18, 0)
  root.add(lug)

  // ---- pass 3: finish ----
  root.scale.setScalar(scale)
  root.userData.sculptRuntime = {
    reference: 'instant-camera-reference.webp',
    nodes: [
      'Body',
      'FilmBase',
      'LeatheretteBand',
      'LensAssembly',
      'Viewfinder',
      'Flash',
      'ShutterButton',
      'FilmSlot',
      'StrapLug',
    ],
  }

  return root
}
