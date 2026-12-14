import { T, scene, group, put, motion, batch, pi, sin, cos, min, max, glow, V } from './studio.js'
import { stable } from './stable.js'
import { herd } from './animals.js'
import { parent } from './family.js'
import { landscape, heaven, sky } from './night.js'
export function createScene(renderer) {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.13
  scene.fog = new T.FogExp2(0x253d6a, 0.022)
  const camera = new T.PerspectiveCamera(45, 1, 0.05, 105)
  const setSky = heaven(),
    world = group(scene)
  landscape(world)
  stable(world)
  herd(world)
  parent(world, false)
  parent(world, true)
  batch(world)
  scene.add(new T.HemisphereLight(0x9abefe, 0x955638, 0.65))
  put(scene, new T.DirectionalLight(0x608dff, 1.62), -4, 6, -5)
  const key = put(scene, new T.SpotLight(0xffdea2, 17, 9, 1.05, 0.8, 1.65), 0, 3.21, 2.5)
  key.target = put(scene, new T.Object3D(), 0, 0.55, 0.42)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.normalBias = 0.014
  key.shadow.bias = -0.0005
  key.shadow.camera.near = 0.4
  put(scene, new T.PointLight(0xffad44, 2.65, 4.6, 1.6), 0, 1.084, 1.125)
  put(scene, new T.PointLight(0xff9d3f, 2.26, 4.61, 1.57), 0, 1.44, -0.758)
  glow(scene, 0, 0.98, 0.53, 3.7, 0xff8729, 0.2)
  return { camera, setSky }
}
