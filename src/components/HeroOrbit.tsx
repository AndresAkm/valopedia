import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { Agent } from '../types/valorant'
import { getAgentImage } from '../content/agentImages'

type Props = {
  agents: Agent[]
  selectedName: string
  onSelect: (name: string) => void
  onActivate: (name: string) => void
}

const CARD_W = 1.14
const CARD_H = 1.54
const AUTO_SPEED = 0.2
const DRAG_SENS = 0.006
const TAU = Math.PI * 2

const ROLE_COLORS: Record<string, number> = {
  Duelista: 0xb23a36,
  Controlador: 0x4c7a8c,
  Iniciador: 0xb98b4e,
  Centinela: 0x5e8c6a,
}

const textureCache = new Map<string, THREE.Texture>()

type Item = {
  group: THREE.Group
  agent: Agent
  angle: number
  materials: THREE.MeshBasicMaterial[]
  glowMat: THREE.MeshBasicMaterial
  pickables: THREE.Object3D[]
}

type Focus = { from: number; to: number; t: number; name: string }

type Engine = {
  build: (agents: Agent[]) => void
  setSelected: (name: string) => void
  dispose: () => void
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function makeSoftTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    )
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.35, 'rgba(255,255,255,0.4)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeRing(radius: number, color: number, opacity: number) {
  const points: THREE.Vector3[] = []
  const segments = 128
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * TAU
    points.push(
      new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius),
    )
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  })
  const line = new THREE.LineLoop(geometry, material)
  return { line, geometry, material }
}

function createEngine(
  container: HTMLDivElement,
  initialSelected: string,
  onSelect: (name: string) => void,
  onFront: (name: string) => void,
): Engine {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)

  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  const loader = new THREE.TextureLoader()
  const softTexture = makeSoftTexture()

  const group = new THREE.Group()
  scene.add(group)

  // Background aura (role-tinted, additive).
  const bgGlowMat = new THREE.MeshBasicMaterial({
    map: softTexture,
    color: 0xb23a36,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const bgGlow = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), bgGlowMat)
  bgGlow.position.z = -2.5
  scene.add(bgGlow)

  // Holographic rings (scaled to the card radius, flat on the XZ plane).
  const ringGroup = new THREE.Group()
  scene.add(ringGroup)
  const lowRing = makeRing(1.0, 0xb23a36, 0.42)
  lowRing.line.position.y = -0.82
  const highRing = makeRing(1.0, 0x4c7a8c, 0.32)
  highRing.line.position.y = 0.82
  const innerRing = makeRing(0.55, 0xb98b4e, 0.3)
  innerRing.line.position.y = -0.15
  ringGroup.add(lowRing.line, highRing.line, innerRing.line)

  // Floating dust particles.
  const STAR_COUNT = 220
  const starPositions = new Float32Array(STAR_COUNT * 3)
  for (let i = 0; i < STAR_COUNT; i++) {
    const a = Math.random() * TAU
    const r = 0.55 + Math.random() * 1.05
    starPositions[i * 3] = Math.cos(a) * r
    starPositions[i * 3 + 1] = -0.85 + Math.random() * 1.7
    starPositions[i * 3 + 2] = Math.sin(a) * r
  }
  const starGeo = new THREE.BufferGeometry()
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
  const starMat = new THREE.PointsMaterial({
    map: softTexture,
    color: 0xede7db,
    size: 0.055,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const stars = new THREE.Points(starGeo, starMat)
  scene.add(stars)

  const fxGeometries = [
    starGeo,
    lowRing.geometry,
    highRing.geometry,
    innerRing.geometry,
  ]
  const fxMaterials = [
    starMat,
    lowRing.material,
    highRing.material,
    innerRing.material,
  ]

  let items: Item[] = []
  let selected = initialSelected
  let focus: Focus | null = null
  let velocity = 0
  let hoverName: string | null = null
  let radius = 1.8
  let lastInteraction = performance.now()
  let lastFront = -1

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const clock = new THREE.Clock()
  const parallax = new THREE.Vector2()
  const parallaxTarget = new THREE.Vector2()
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  function fitCover(texture: THREE.Texture) {
    const image = texture.image as
      { width?: number; height?: number } | undefined
    if (!image?.width || !image.height) return
    const imageAspect = image.width / image.height
    const cardAspect = CARD_W / CARD_H
    texture.center.set(0.5, 0.5)
    if (imageAspect > cardAspect) {
      texture.repeat.set(cardAspect / imageAspect, 1)
    } else {
      texture.repeat.set(1, imageAspect / cardAspect)
    }
    texture.needsUpdate = true
  }

  function makeTexture(url: string) {
    const cached = textureCache.get(url)
    if (cached) return cached
    const texture = loader.load(url, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace
      fitCover(loaded)
    })
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = maxAniso
    textureCache.set(url, texture)
    return texture
  }

  function updateCamera(nextRadius: number) {
    const fitHeight = CARD_H * 1.52
    const distance =
      fitHeight / (2 * Math.tan((camera.fov / 2) * (Math.PI / 180)))
    camera.position.set(0, 0.06, nextRadius + distance)
    camera.lookAt(0, 0, 0)
  }

  function focusTo(name: string, instant = false) {
    const index = items.findIndex((item) => item.agent.name === name)
    if (index < 0) return
    const wanted = -items[index].angle
    const current = group.rotation.y
    const delta = ((((wanted - current + Math.PI) % TAU) + TAU) % TAU) - Math.PI
    if (instant || reduceMotion) {
      group.rotation.y = current + delta
      focus = null
      lastInteraction = performance.now()
    } else {
      focus = { from: current, to: current + delta, t: 0, name }
      velocity = 0
    }
  }

  function setSelected(name: string) {
    selected = name
    focusTo(name)
  }

  function reportFront() {
    if (items.length === 0) return
    const step = TAU / items.length
    const raw = Math.round(-group.rotation.y / step) % items.length
    const index = ((raw % items.length) + items.length) % items.length
    if (index === lastFront) return
    lastFront = index
    onFront(items[index].agent.name)
  }

  function build(agents: Agent[]) {
    for (const item of items) {
      group.remove(item.group)
      item.group.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const material = mesh.material
        if (Array.isArray(material))
          material.forEach((entry) => entry.dispose())
        else if (material) material.dispose()
      })
    }
    items = []
    lastFront = -1

    const count = agents.length
    if (count === 0) return

    const step = TAU / count
    radius = Math.max(1.45, (CARD_W * 1.18) / (2 * Math.sin(step / 2)))

    const featured = agents.some((agent) => agent.name === selected)
      ? selected
      : agents[0].name
    selected = featured
    const featuredAgent =
      agents.find((agent) => agent.name === featured) ?? agents[0]
    const roleColor = ROLE_COLORS[featuredAgent.role] ?? 0xb23a36

    bgGlowMat.color.setHex(roleColor)
    lowRing.material.color.setHex(roleColor)

    agents.forEach((agent, index) => {
      const angle = index * step
      const baseY = Math.sin(angle * 2) * 0.16
      const card = new THREE.Group()
      card.position.set(
        Math.sin(angle) * radius,
        baseY,
        Math.cos(angle) * radius,
      )
      card.rotation.y = angle

      const materials: THREE.MeshBasicMaterial[] = []
      const pickables: THREE.Object3D[] = []

      const borderMat = new THREE.MeshBasicMaterial({
        color: 0x30363f,
        transparent: true,
      })
      const border = new THREE.Mesh(
        new THREE.PlaneGeometry(CARD_W + 0.07, CARD_H + 0.07),
        borderMat,
      )
      border.position.z = -0.002
      card.add(border)
      materials.push(borderMat)

      const bgMat = new THREE.MeshBasicMaterial({
        color: 0x12151a,
        transparent: true,
      })
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), bgMat)
      card.add(bg)
      materials.push(bgMat)

      const imgMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
      })
      const img = new THREE.Mesh(
        new THREE.PlaneGeometry(CARD_W, CARD_H),
        imgMat,
      )
      img.position.z = 0.001
      const url = getAgentImage(agent.name)
      if (url) imgMat.map = makeTexture(url)
      card.add(img)
      materials.push(imgMat)

      const accentMat = new THREE.MeshBasicMaterial({
        color: ROLE_COLORS[agent.role] ?? 0xb23a36,
        transparent: true,
      })
      const accent = new THREE.Mesh(
        new THREE.PlaneGeometry(CARD_W, 0.05),
        accentMat,
      )
      accent.position.set(0, -CARD_H / 2 + 0.025, 0.003)
      card.add(accent)
      materials.push(accentMat)

      const glowMat = new THREE.MeshBasicMaterial({
        map: softTexture,
        color: ROLE_COLORS[agent.role] ?? 0xb23a36,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(CARD_W * 1.8, CARD_H * 1.55),
        glowMat,
      )
      glow.position.z = -0.09
      card.add(glow)

      for (const pickable of [bg, img, accent]) {
        pickable.userData.agentName = agent.name
        pickables.push(pickable)
      }

      group.add(card)
      items.push({ group: card, agent, angle, materials, glowMat, pickables })
    })

    ringGroup.scale.set(radius, 1, radius)
    stars.scale.set(radius, 1, radius)
    updateCamera(radius)
    focusTo(featured, true)
  }

  function pick(clientX: number, clientY: number): string | null {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const meshes = items.flatMap((item) => item.pickables)
    const hits = raycaster.intersectObjects(meshes, false)
    for (const hit of hits) {
      const name = (hit.object.userData as { agentName?: string }).agentName
      if (!name) continue
      const item = items.find((entry) => entry.agent.name === name)
      if (item && Math.cos(item.angle + group.rotation.y) > 0.15) return name
    }
    return null
  }

  const canvas = renderer.domElement
  let pointerDown = false
  let lastX = 0
  let moved = 0

  function handleDown(event: PointerEvent) {
    pointerDown = true
    focus = null
    velocity = 0
    moved = 0
    lastX = event.clientX
    lastInteraction = performance.now()
    canvas.setPointerCapture(event.pointerId)
  }

  function handleMove(event: PointerEvent) {
    if (pointerDown) {
      const dx = event.clientX - lastX
      lastX = event.clientX
      group.rotation.y += dx * DRAG_SENS
      velocity = dx * DRAG_SENS
      moved += Math.abs(dx)
      lastInteraction = performance.now()
      return
    }
    hoverName = pick(event.clientX, event.clientY)
    canvas.style.cursor = hoverName ? 'pointer' : 'grab'

    const rect = canvas.getBoundingClientRect()
    parallaxTarget.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    parallaxTarget.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
  }

  function handleUp(event: PointerEvent) {
    if (!pointerDown) return
    pointerDown = false
    try {
      canvas.releasePointerCapture(event.pointerId)
    } catch {
      /* ignore */
    }
    if (moved < 6) {
      const name = pick(event.clientX, event.clientY)
      if (name) onSelect(name)
    }
    lastInteraction = performance.now()
  }

  function handleLeave() {
    pointerDown = false
    hoverName = null
    parallaxTarget.set(0, 0)
    canvas.style.cursor = 'grab'
  }

  canvas.style.cursor = 'grab'
  canvas.addEventListener('pointerdown', handleDown)
  canvas.addEventListener('pointermove', handleMove)
  canvas.addEventListener('pointerup', handleUp)
  canvas.addEventListener('pointercancel', handleLeave)
  canvas.addEventListener('pointerleave', handleLeave)

  const resizeObserver = new ResizeObserver(() => {
    const width = container.clientWidth
    const height = container.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  })
  resizeObserver.observe(container)

  let raf = 0
  let running = true
  function frame() {
    if (!running) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(clock.getDelta(), 0.05)
    const now = performance.now()

    if (focus) {
      focus.t += dt / 0.85
      const t = Math.min(focus.t, 1)
      group.rotation.y =
        focus.from + (focus.to - focus.from) * easeInOutCubic(t)
      if (t >= 1) {
        selected = focus.name
        focus = null
        lastInteraction = now
      }
    } else if (!pointerDown) {
      group.rotation.y += velocity
      if (Math.abs(velocity) > 0.0004) {
        velocity *= 0.93
      } else {
        velocity = 0
        if (!reduceMotion && now - lastInteraction > 3000)
          group.rotation.y += AUTO_SPEED * dt
      }
    }

    group.position.y = reduceMotion ? 0 : Math.sin(now * 0.0006) * 0.045

    if (!reduceMotion) {
      parallax.lerp(parallaxTarget, Math.min(1, dt * 3))
      ringGroup.rotation.y += dt * 0.18
      stars.rotation.y -= dt * 0.05
      bgGlowMat.opacity = 0.2 + Math.sin(now * 0.001) * 0.05
    } else {
      parallax.set(0, 0)
    }

    camera.position.x = parallax.x * 0.3
    camera.position.y = 0.06 + parallax.y * 0.2
    camera.lookAt(0, 0, 0)

    for (const item of items) {
      const facing = Math.cos(item.angle + group.rotation.y)
      const visible = THREE.MathUtils.clamp(facing, 0, 1)
      const opacity = 0.06 + 0.94 * Math.pow(visible, 0.65)
      for (const material of item.materials) material.opacity = opacity
      item.glowMat.opacity = Math.pow(visible, 0.9) * 0.55
      item.group.visible = facing > -0.2
      const targetScale = hoverName === item.agent.name ? 1.06 : 1
      const nextScale =
        item.group.scale.x +
        (targetScale - item.group.scale.x) * Math.min(1, dt * 12)
      item.group.scale.setScalar(nextScale)
    }

    if (!focus) reportFront()

    renderer.render(scene, camera)
  }
  frame()

  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true
        clock.getDelta()
        frame()
      } else if (!entry.isIntersecting && running) {
        running = false
        cancelAnimationFrame(raf)
      }
    },
    { threshold: 0.01 },
  )
  visibilityObserver.observe(container)

  function dispose() {
    cancelAnimationFrame(raf)
    resizeObserver.disconnect()
    visibilityObserver.disconnect()
    canvas.removeEventListener('pointerdown', handleDown)
    canvas.removeEventListener('pointermove', handleMove)
    canvas.removeEventListener('pointerup', handleUp)
    canvas.removeEventListener('pointercancel', handleLeave)
    canvas.removeEventListener('pointerleave', handleLeave)
    for (const item of items) {
      item.group.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const material = mesh.material
        if (Array.isArray(material))
          material.forEach((entry) => entry.dispose())
        else if (material) material.dispose()
      })
    }
    fxGeometries.forEach((geometry) => geometry.dispose())
    fxMaterials.forEach((material) => material.dispose())
    bgGlow.geometry.dispose()
    bgGlowMat.dispose()
    softTexture.dispose()
    textureCache.forEach((texture) => texture.dispose())
    textureCache.clear()
    renderer.dispose()
    canvas.remove()
  }

  return { build, setSelected, dispose }
}

export default function HeroOrbit({
  agents,
  selectedName,
  onSelect,
  onActivate,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<Engine | null>(null)
  const onSelectRef = useRef(onSelect)
  const onActivateRef = useRef(onActivate)
  const autoSelectedRef = useRef<string | null>(null)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    onActivateRef.current = onActivate
  }, [onActivate])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const engine = createEngine(
      mount,
      selectedName,
      (name) => {
        onSelectRef.current(name)
        onActivateRef.current(name)
      },
      (name) => {
        autoSelectedRef.current = name
        onSelectRef.current(name)
      },
    )
    engineRef.current = engine
    return () => {
      engine.dispose()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    engineRef.current?.build(agents)
  }, [agents])

  useEffect(() => {
    const fromAuto = autoSelectedRef.current === selectedName
    autoSelectedRef.current = null
    if (fromAuto) return
    engineRef.current?.setSelected(selectedName)
  }, [selectedName])

  return <div className="orbit__canvas" ref={mountRef} aria-hidden="true" />
}
