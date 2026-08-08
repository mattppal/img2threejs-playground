import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * Procedural hard-surface earbuds charging case, rebuilt from a single 3/4 reference photo.
 * Primitives + one height-gradient enamel shader — no imported meshes.
 */

export interface EarbudsCaseOptions {
  /** Uniform world scale (default 1) */
  scale?: number
}

const BODY_COLOR = 0xf2f0ec
const ACCENT = 0x2a2a2a
const LED_ON = 0x4ade80

function makeBodyMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: BODY_COLOR,
    roughness: 0.55,
    metalness: 0.05,
  })
}

function makeLidMaterial(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.08,
    envMapIntensity: 0.35,
  })

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMinY = { value: -0.15 }
    shader.uniforms.uMaxY = { value: 0.55 }

    shader.vertexShader =
      'varying float vGradY;\n' +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vec4 _wp = modelMatrix * vec4( transformed, 1.0 );
         vGradY = _wp.y;`,
      )

    shader.fragmentShader =
      'varying float vGradY;\nuniform float uMinY;\nuniform float uMaxY;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float gY = clamp((vGradY - uMinY) / (uMaxY - uMinY), 0.0, 1.0);
         vec3 top = vec3(0.96, 0.94, 0.91);
         vec3 bottom = vec3(0.86, 0.83, 0.78);
         diffuseColor.rgb *= mix(bottom, top, gY);`,
      )
  }
  mat.customProgramCacheKey = () => 'earbuds-case-lid-gradient-v1'
  return mat
}

function makeAccentMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: ACCENT,
    roughness: 0.4,
    metalness: 0.35,
  })
}

function makeLedMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: LED_ON,
    emissive: LED_ON,
    emissiveIntensity: 1.2,
    roughness: 0.35,
    metalness: 0,
  })
}

function makeEarbudMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.65,
    metalness: 0.1,
  })
}

export function createEarbudsCaseModel(
  options: EarbudsCaseOptions = {},
): THREE.Group {
  const scale = options.scale ?? 1
  const root = new THREE.Group()
  root.name = 'EarbudsCase'

  const bodyMat = makeBodyMaterial()
  const lidMat = makeLidMaterial()
  const accentMat = makeAccentMaterial()
  const ledMat = makeLedMaterial()
  const budMat = makeEarbudMaterial()

  const body = new THREE.Mesh(
    new RoundedBoxGeometry(1.05, 0.42, 0.72, 6, 0.08),
    bodyMat,
  )
  body.name = 'Body'
  body.position.y = 0
  root.add(body)

  const lidPivot = new THREE.Group()
  lidPivot.name = 'LidPivot'
  lidPivot.position.set(-0.42, 0.18, 0)
  root.add(lidPivot)

  const lid = new THREE.Mesh(
    new RoundedBoxGeometry(1.02, 0.22, 0.68, 6, 0.07),
    lidMat,
  )
  lid.name = 'Lid'
  lid.position.set(0.42, 0.14, 0)
  lidPivot.add(lid)

  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.62, 16),
    accentMat,
  )
  hinge.name = 'Hinge'
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(-0.42, 0.2, 0)
  root.add(hinge)

  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.012, 0.58),
    accentMat,
  )
  seam.name = 'Seam'
  seam.position.y = 0.2
  root.add(seam)

  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), ledMat)
  led.name = 'StatusLed'
  led.position.set(0.38, 0.08, 0.36)
  root.add(led)

  const pocketL = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.12, 0.32, 4, 0.04),
    budMat,
  )
  pocketL.name = 'EarbudLeft'
  pocketL.position.set(-0.22, 0.14, 0.05)
  pocketL.rotation.z = 0.12
  root.add(pocketL)

  const pocketR = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.12, 0.32, 4, 0.04),
    budMat,
  )
  pocketR.name = 'EarbudRight'
  pocketR.position.set(0.22, 0.14, 0.05)
  pocketR.rotation.z = -0.12
  root.add(pocketR)

  const stemL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 0.14, 12),
    budMat,
  )
  stemL.position.set(-0.22, 0.06, 0.18)
  stemL.rotation.x = Math.PI / 2.8
  root.add(stemL)

  const stemR = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 0.14, 12),
    budMat,
  )
  stemR.position.set(0.22, 0.06, 0.18)
  stemR.rotation.x = Math.PI / 2.8
  root.add(stemR)

  root.scale.setScalar(scale)
  root.userData.sculptRuntime = {
    nodes: ['Body', 'Lid', 'Hinge', 'EarbudLeft', 'EarbudRight'],
  }

  return root
}
