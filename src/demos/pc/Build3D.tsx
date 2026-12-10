import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LuRotate3D, LuRotateCcw } from 'react-icons/lu'
import { Color, MeshBasicMaterial, MeshStandardMaterial, Vector3, type Group, type PointLight } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { FilterChip } from '../kit'
import { parts, slots, type Category, type Part } from './data'

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

const finishes = [
  { id: 'midnight', label: 'Midnight', color: '#15181E' },
  { id: 'arctic', label: 'Arctic white', color: '#E6E9EE' },
  { id: 'gunmetal', label: 'Gunmetal', color: '#4A515C' },
  { id: 'sakura', label: 'Sakura', color: '#E7B8C4' },
] as const

const lights = [
  { id: 'lime', label: 'Lime', color: '#C6F432' },
  { id: 'cyan', label: 'Cyan', color: '#5CC8FF' },
  { id: 'magenta', label: 'Magenta', color: '#FF4FD8' },
  { id: 'amber', label: 'Amber', color: '#FF9A3D' },
  { id: 'red', label: 'Red', color: '#FF3B3B' },
  { id: 'white', label: 'White', color: '#F4F6FA' },
] as const

const effects = [
  { id: 'static', label: 'Static' },
  { id: 'breathe', label: 'Breathe' },
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'off', label: 'Off' },
] as const
type Effect = (typeof effects)[number]['id']

type Build = Partial<Record<Category, string>>
const byId = (id?: string) => (id ? parts.find((p) => p.id === id) ?? null : null)

/* ------------------------------------------------------------------ */
/* Shared materials                                                    */
/* ------------------------------------------------------------------ */

type Mats = { ghost: MeshBasicMaterial; rgb: MeshStandardMaterial }
const MatCtx = createContext<Mats | null>(null)
const useMats = () => useContext(MatCtx)!

function Mat({ color, ghost, metal = 0.35, rough = 0.55, rgb, opacity }: { color?: string; ghost?: boolean; metal?: number; rough?: number; rgb?: boolean; opacity?: number }) {
  const m = useMats()
  if (ghost) return <primitive object={m.ghost} attach="material" />
  if (rgb) return <primitive object={m.rgb} attach="material" />
  return <meshStandardMaterial color={color} metalness={metal} roughness={rough} transparent={opacity !== undefined} opacity={opacity ?? 1} />
}

type V3 = [number, number, number]
function Box({ size, pos, rot, ...m }: { size: V3; pos: V3; rot?: V3 } & Parameters<typeof Mat>[0]) {
  return (
    <mesh position={pos} rotation={rot}>
      <boxGeometry args={size} />
      <Mat {...m} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ */
/* Movement: explode + pop-in                                          */
/* ------------------------------------------------------------------ */

type PartProps = { ghost: boolean }
type Hover = (label: string | null) => void

function Movable({ base = [0, 0, 0], off, exploded, pop, label, cat, onHover, onPick, children }: {
  base?: V3; off: V3; exploded: boolean; pop: boolean; label: string; cat?: Category; onHover: Hover; onPick: (c: Category) => void; children: ReactNode
}) {
  const ref = useRef<Group>(null)
  const target = useMemo(() => new Vector3(), [])
  useLayoutEffect(() => {
    ref.current?.position.set(base[0], base[1] + (pop ? 0.45 : 0), base[2])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const k = exploded ? 0.6 : 0
    target.set(base[0] + off[0] * k, base[1] + off[1] * k, base[2] + off[2] * k)
    g.position.lerp(target, 1 - Math.exp(-dt * 7))
  })
  return (
    <group
      ref={ref}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        onHover(label)
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onHover(label)
        if (cat) onPick(cat)
      }}
    >
      {children}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Parts (1 unit ≈ 265 mm)                                             */
/* ------------------------------------------------------------------ */

const BOARD_Z = -0.44 // front face of the motherboard tray
const BOARD_TOP = 0.86
// Case interior (mid-tower proportions)
const TOP = 1.12
const BOT = -0.85
const FRONT = 0.8
const REAR = -1.05
const SHROUD = -0.4
const CX = (FRONT + REAR) / 2
const CY = (TOP + BOT) / 2
const CW = FRONT - REAR
const CH = TOP - BOT

function Fan({ pos, rot = [0, 0, 0], r = 0.19, ghost, frame = '#1A1D23', speed = 6 }: { pos: V3; rot?: V3; r?: number; ghost: boolean; frame?: string; speed?: number }) {
  const blades = useRef<Group>(null)
  useFrame((_, dt) => {
    if (blades.current && !ghost) blades.current.rotation.z += dt * speed
  })
  return (
    <group position={pos} rotation={rot}>
      <Box size={[r * 2.15, r * 2.15, 0.06]} pos={[0, 0, -0.005]} color={frame} ghost={ghost} opacity={ghost ? undefined : 0.92} />
      <mesh position={[0, 0, 0.03]}>
        <torusGeometry args={[r * 0.98, 0.018, 8, 40]} />
        <Mat rgb ghost={ghost} />
      </mesh>
      <group ref={blades} position={[0, 0, 0.032]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[r * 0.3, r * 0.3, 0.03, 20]} />
          <Mat color="#2A2E36" ghost={ghost} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} rotation={[0.35, 0, (i / 7) * Math.PI * 2]} position={[Math.cos((i / 7) * Math.PI * 2) * r * 0.62, Math.sin((i / 7) * Math.PI * 2) * r * 0.62, 0]}>
            <boxGeometry args={[r * 0.62, r * 0.24, 0.008]} />
            <Mat color="#E9ECF1" ghost={ghost} metal={0.1} rough={0.4} opacity={ghost ? undefined : 0.85} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Motherboard({ ghost, part }: PartProps & { part: Part | null }) {
  const atx = !part || part.id === 'pp-05'
  const h = atx ? 1.15 : 0.92
  const accent = part?.socket === 'LGA1700' ? '#5B6270' : '#9AA3B2'
  const cy = BOARD_TOP - h / 2
  return (
    <group>
      <Box size={[0.92, h, 0.03]} pos={[-0.49, cy, BOARD_Z - 0.015]} color="#2A303A" ghost={ghost} rough={0.8} />
      {/* VRM heatsinks */}
      <Box size={[0.08, 0.34, 0.06]} pos={[-0.86, BOARD_TOP - 0.3, BOARD_Z + 0.03]} color={accent} ghost={ghost} metal={0.7} rough={0.35} />
      <Box size={[0.36, 0.08, 0.06]} pos={[-0.62, BOARD_TOP - 0.08, BOARD_Z + 0.03]} color={accent} ghost={ghost} metal={0.7} rough={0.35} />
      {/* rear I/O cover with light strip */}
      <Box size={[0.1, 0.4, 0.09]} pos={[-0.9, BOARD_TOP - 0.32, BOARD_Z + 0.05]} color="#2B3039" ghost={ghost} />
      <Box size={[0.012, 0.36, 0.012]} pos={[-0.845, BOARD_TOP - 0.32, BOARD_Z + 0.1]} rgb ghost={ghost} />
      {/* chipset + M.2 covers */}
      <Box size={[0.2, 0.18, 0.03]} pos={[-0.22, cy - h * 0.25, BOARD_Z + 0.015]} color={accent} ghost={ghost} metal={0.7} rough={0.35} />
      <Box size={[0.55, 0.07, 0.02]} pos={[-0.55, BOARD_TOP - (atx ? 0.75 : 0.66), BOARD_Z + 0.01]} color={accent} ghost={ghost} metal={0.6} />
      {/* PCIe slot */}
      <Box size={[0.6, 0.025, 0.03]} pos={[-0.6, BOARD_TOP - 0.56, BOARD_Z + 0.015]} color="#0E1014" ghost={ghost} />
      {/* DIMM slots */}
      {[-0.2, -0.13].map((x) => (
        <Box key={x} size={[0.025, 0.52, 0.025]} pos={[x, BOARD_TOP - 0.3, BOARD_Z + 0.012]} color="#0E1014" ghost={ghost} />
      ))}
    </group>
  )
}

function Cpu({ ghost, part }: PartProps & { part: Part | null }) {
  const amd = part?.socket !== 'LGA1700'
  return (
    <group position={[-0.47, BOARD_TOP - 0.3, BOARD_Z]}>
      <Box size={[0.17, 0.17, 0.02]} pos={[0, 0, 0.01]} color="#2B6E3F" ghost={ghost} />
      <Box size={amd ? [0.15, 0.15, 0.02] : [0.13, 0.15, 0.02]} pos={[0, 0, 0.03]} color="#C9CED6" ghost={ghost} metal={0.85} rough={0.25} />
    </group>
  )
}

function StockCooler({ ghost, intel }: PartProps & { intel: boolean }) {
  return (
    <group position={[-0.47, BOARD_TOP - 0.3, BOARD_Z + 0.05]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]}>
        <cylinderGeometry args={[0.17, 0.18, 0.09, 40]} />
        <Mat color={intel ? '#2A2E36' : '#1A1D22'} ghost={ghost} metal={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[0.15, 0.012, 8, 40]} />
        <Mat rgb={!intel} color="#3A3F48" ghost={ghost} />
      </mesh>
      <Fan pos={[0, 0, 0.07]} r={0.13} ghost={ghost} frame={intel ? '#2A2E36' : '#15171B'} speed={8} />
    </group>
  )
}

function AioPump({ ghost }: PartProps) {
  return (
    <group position={[-0.47, BOARD_TOP - 0.3, BOARD_Z + 0.07]}>
      <RoundedBox args={[0.22, 0.22, 0.1]} radius={0.03} smoothness={3}>
        <Mat color="#EEF1F5" ghost={ghost} metal={0.2} rough={0.35} />
      </RoundedBox>
      <mesh position={[0, 0, 0.052]}>
        <torusGeometry args={[0.07, 0.012, 8, 40]} />
        <Mat rgb ghost={ghost} />
      </mesh>
      {/* tubes up to the radiator */}
      {[-0.05, 0.05].map((x) => (
        <mesh key={x} position={[x, 0.245, -0.02]}>
          <cylinderGeometry args={[0.022, 0.022, 0.27, 12]} />
          <Mat color="#E3E6EB" ghost={ghost} rough={0.7} />
        </mesh>
      ))}
    </group>
  )
}

function Radiator({ ghost }: PartProps) {
  return (
    <group position={[-0.12, 0.99, -0.05]}>
      <Box size={[1.38, 0.08, 0.46]} pos={[0, 0.04, 0]} color="#E9ECF0" ghost={ghost} metal={0.4} rough={0.5} />
      {[-0.45, 0, 0.45].map((x) => (
        <Fan key={x} pos={[x, -0.03, 0]} rot={[Math.PI / 2, 0, 0]} r={0.2} ghost={ghost} frame="#F1F3F6" />
      ))}
    </group>
  )
}

function Ram({ ghost }: PartProps) {
  return (
    <group>
      {[-0.2, -0.13].map((x) => (
        <group key={x} position={[x, BOARD_TOP - 0.3, BOARD_Z + 0.08]}>
          <Box size={[0.03, 0.5, 0.13]} pos={[0, 0, 0]} color="#1B1E24" ghost={ghost} metal={0.6} rough={0.4} />
          <Box size={[0.032, 0.5, 0.025]} pos={[0, 0, 0.075]} rgb ghost={ghost} />
        </group>
      ))}
    </group>
  )
}

function Gpu({ ghost, part }: PartProps & { part: Part | null }) {
  const amd = part?.id === 'pp-02'
  const len = amd ? 1.26 : 1.14
  const shroud = amd ? '#26272B' : '#17191E'
  const accent = amd ? '#C9A14A' : '#9AA3B2'
  const x0 = -0.95 + len / 2
  return (
    <group position={[x0, BOARD_TOP - 0.68, BOARD_Z + 0.25]}>
      <Box size={[len, 0.2, 0.46]} pos={[0, 0, 0]} color={shroud} ghost={ghost} metal={0.5} rough={0.45} />
      {/* backplate stripe + light bar on the visible edge */}
      <Box size={[len * 0.9, 0.025, 0.012]} pos={[0, 0.05, 0.236]} color={accent} ghost={ghost} metal={0.8} rough={0.3} />
      <Box size={[len * 0.55, 0.02, 0.012]} pos={[len * 0.12, -0.04, 0.236]} rgb ghost={ghost} />
      {/* fans underneath */}
      {[-len / 3, 0, len / 3].map((x) => (
        <Fan key={x} pos={[x, -0.105, 0]} rot={[Math.PI / 2, 0, 0]} r={0.16} ghost={ghost} frame={shroud} speed={5} />
      ))}
      {/* PCIe bracket */}
      <Box size={[0.02, 0.22, 0.48]} pos={[-len / 2 - 0.01, 0.01, 0]} color="#8A929E" ghost={ghost} metal={0.8} />
    </group>
  )
}

function Ssd({ ghost }: PartProps) {
  return (
    <group position={[0.45, SHROUD + 0.02, 0.12]}>
      <Box size={[0.38, 0.03, 0.27]} pos={[0, 0, 0]} color="#22262D" ghost={ghost} metal={0.5} />
      <Box size={[0.2, 0.002, 0.12]} pos={[0, 0.016, 0]} color="#C6F432" ghost={ghost} rough={0.8} />
    </group>
  )
}

function Psu({ ghost }: PartProps) {
  return (
    <group position={[-0.68, (BOT + SHROUD) / 2, -0.05]}>
      <Box size={[0.6, 0.3, 0.56]} pos={[0, 0, 0]} color="#16181D" ghost={ghost} metal={0.4} />
      <Box size={[0.3, 0.07, 0.004]} pos={[0.05, 0.02, 0.281]} color="#C9CED6" ghost={ghost} metal={0.8} />
      <Fan pos={[0, 0.155, 0]} rot={[-Math.PI / 2, 0, 0]} r={0.18} ghost={ghost} frame="#16181D" speed={3} />
    </group>
  )
}

function Case({ ghost, finish, glass, exploded, onHover, onPick, label }: PartProps & {
  finish: string; glass: boolean; exploded: boolean; onHover: Hover; onPick: (c: Category) => void; label: string
}) {
  const move = (off: V3, node: ReactNode, key: string) => (
    <Movable key={key} off={off} exploded={exploded} pop={false} label={label} cat="Case" onHover={onHover} onPick={onPick}>
      {node}
    </Movable>
  )
  return (
    <group>
      {move([0, 0, -0.35], <Box size={[CW, CH, 0.03]} pos={[CX, CY, -0.5]} color={finish} ghost={ghost} rough={0.7} />, 'back')}
      {move([0, 0.45, 0], <Box size={[CW, 0.04, 1.0]} pos={[CX, TOP, 0]} color={finish} ghost={ghost} rough={0.7} />, 'top')}
      {move([0, -0.1, 0], (
        <group>
          <Box size={[CW, 0.04, 1.0]} pos={[CX, BOT, 0]} color={finish} ghost={ghost} rough={0.7} />
          {[[REAR + 0.15, -0.4], [FRONT - 0.15, -0.4], [REAR + 0.15, 0.4], [FRONT - 0.15, 0.4]].map(([x, z]) => (
            <Box key={`${x}${z}`} size={[0.14, 0.05, 0.14]} pos={[x, BOT - 0.045, z]} color="#0C0D10" ghost={ghost} />
          ))}
        </group>
      ), 'bottom')}
      {move([-0.35, 0, 0], <Box size={[0.03, CH, 1.0]} pos={[REAR, CY, 0]} color={finish} ghost={ghost} rough={0.7} />, 'rear')}
      {/* walnut front with slats */}
      {move([0.55, 0, 0], (
        <group position={[FRONT + 0.02, CY, 0]}>
          <Box size={[0.05, CH, 1.0]} pos={[0, 0, 0]} color="#6B4426" ghost={ghost} metal={0} rough={0.75} />
          {Array.from({ length: 9 }, (_, i) => (
            <Box key={i} size={[0.03, CH - 0.1, 0.035]} pos={[0.035, 0, -0.42 + i * 0.105]} color="#5A3820" ghost={ghost} metal={0} rough={0.8} />
          ))}
          <Box size={[0.012, CH * 0.72, 0.012]} pos={[0.055, 0, 0.47]} rgb ghost={ghost} />
        </group>
      ), 'front')}
      {/* PSU shroud: top plate + front half of the side, so the PSU shows at the back */}
      {move([0, -0.25, 0.25], (
        <group>
          <Box size={[CW - 0.04, 0.03, 0.98]} pos={[CX, SHROUD, 0]} color={finish} ghost={ghost} rough={0.7} />
          <Box size={[FRONT, SHROUD - BOT, 0.02]} pos={[FRONT / 2, (BOT + SHROUD) / 2, 0.48]} color={finish} ghost={ghost} rough={0.7} />
        </group>
      ), 'shroud')}
      {/* rear exhaust fan (comes with the case) */}
      {move([-0.35, 0, 0], <Fan pos={[REAR + 0.03, 0.5, -0.05]} rot={[0, Math.PI / 2, 0]} r={0.2} ghost={ghost} />, 'rearfan')}
      {/* glass side panel: never blocks hovering the parts behind it */}
      {glass && (
        <Movable off={[0, 0, 0.9]} exploded={exploded} pop={false} label={label} onHover={onHover} onPick={onPick}>
          <mesh position={[CX, CY, 0.51]} raycast={() => null}>
            <boxGeometry args={[CW, CH, 0.02]} />
            {ghost ? <Mat ghost /> : <meshPhysicalMaterial color="#B8C4D6" transparent opacity={0.14} roughness={0.05} metalness={0} />}
          </mesh>
        </Movable>
      )}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

function RgbDriver({ mat, light, color, effect }: { mat: MeshStandardMaterial; light: React.RefObject<PointLight | null>; color: string; effect: Effect }) {
  const c = useMemo(() => new Color(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (effect === 'off') {
      mat.emissive.set('#000000')
      mat.emissiveIntensity = 0
      if (light.current) light.current.intensity = 0
      return
    }
    if (effect === 'rainbow') c.setHSL((t * 0.12) % 1, 1, 0.55)
    else c.set(color)
    const k = effect === 'breathe' ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.2)) : 1
    mat.emissive.copy(c)
    mat.emissiveIntensity = 1.8 * k
    if (light.current) {
      light.current.color.copy(c)
      light.current.intensity = 2.2 * k
    }
  })
  return null
}

/** Lets a vertical swipe scroll the page on phones; sideways drags still rotate the model. */
function TouchPanY() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const id = window.setTimeout(() => (gl.domElement.style.touchAction = 'pan-y'), 0)
    return () => window.clearTimeout(id)
  }, [gl])
  return null
}

function Scene({ build, finish, lightColor, effect, glass, exploded, autoRotate, controls, onHover, onPick }: {
  build: Build; finish: string; lightColor: string; effect: Effect; glass: boolean; exploded: boolean; autoRotate: boolean
  controls: React.RefObject<OrbitControlsImpl | null>; onHover: Hover; onPick: (c: Category) => void
}) {
  const mats = useMemo<Mats>(
    () => ({
      ghost: new MeshBasicMaterial({ color: '#9FB2D0', transparent: true, opacity: 0.2, depthWrite: false }),
      rgb: new MeshStandardMaterial({ color: '#0A0B0D', emissive: new Color(lightColor), emissiveIntensity: 1.8, roughness: 0.4 }),
    }),
    // materials live for the life of the scene; colour is driven per frame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const glow = useRef<PointLight>(null)

  const cpu = byId(build.CPU)
  const mobo = byId(build.Motherboard)
  const gpu = byId(build.GPU)
  const cooling = byId(build.Cooling)
  const name = (cat: Category, fallback: string) => byId(build[cat])?.name ?? `Empty: ${fallback} — click to choose`

  const P = (cat: Category, fallback: string, off: V3, node: (ghost: boolean) => ReactNode, show = true) => {
    if (!show) return null
    const id = build[cat]
    return (
      <Movable key={`${cat}-${id ?? 'ghost'}`} off={off} exploded={exploded} pop={!!id} label={name(cat, fallback)} cat={cat} onHover={onHover} onPick={onPick}>
        {node(!id)}
      </Movable>
    )
  }

  return (
    <MatCtx.Provider value={mats}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} color="#9DB4FF" />
      <pointLight ref={glow} position={[0, 0.2, 0.1]} distance={3.2} decay={1.6} />
      <RgbDriver mat={mats.rgb} light={glow} color={lightColor} effect={effect} />

      <group position={[-CX, -CY + 0.02, 0]}>
        <Case ghost={!build.Case} finish={finish} glass={glass} exploded={exploded} onHover={onHover} onPick={onPick} label={name('Case', 'case')} />
        {P('Motherboard', 'motherboard', [0, 0, -0.15], (g) => <Motherboard ghost={g} part={mobo} />)}
        {P('CPU', 'processor', [0, 0, 0.55], (g) => <Cpu ghost={g} part={cpu} />)}
        {P('Memory', 'memory', [0.25, 0, 0.6], (g) => <Ram ghost={g} />)}
        {P('GPU', 'graphics card', [0, -0.15, 0.75], (g) => <Gpu ghost={g} part={gpu} />)}
        {P('Storage', 'storage', [0.35, 0.15, 0.6], (g) => <Ssd ghost={g} />)}
        {P('Power', 'power supply', [-0.3, -0.45, 0.4], (g) => <Psu ghost={g} />)}
        {/* Cooling: liquid cooler → pump + top radiator; otherwise a stock cooler once there's a CPU */}
        {cooling?.id === 'pp-11' ? (
          <>
            <Movable key="pump" off={[0, 0, 0.95]} exploded={exploded} pop label={cooling.name} cat="Cooling" onHover={onHover} onPick={onPick}>
              <AioPump ghost={false} />
            </Movable>
            <Movable key="rad" off={[0, 0.7, 0]} exploded={exploded} pop label={cooling.name} cat="Cooling" onHover={onHover} onPick={onPick}>
              <Radiator ghost={false} />
            </Movable>
          </>
        ) : (
          cpu && (
            <Movable key={`stock-${cpu.id}`} off={[0, 0, 0.95]} exploded={exploded} pop label={`Stock cooler (in the box with the ${cpu.name.split(',')[0]})`} cat="Cooling" onHover={onHover} onPick={onPick}>
              <StockCooler ghost={false} intel={cpu.socket === 'LGA1700'} />
            </Movable>
          )
        )}
        {cooling?.id === 'pp-12' && (
          <Movable key="frontfans" off={[0.45, 0, 0]} exploded={exploded} pop label={cooling.name} cat="Cooling" onHover={onHover} onPick={onPick}>
            {[0.68, 0.28, -0.12].map((y) => (
              <Fan key={y} pos={[FRONT - 0.07, y, 0]} rot={[0, -Math.PI / 2, 0]} r={0.2} ghost={false} frame="#F1F3F6" />
            ))}
          </Movable>
        )}
      </group>

      <ContactShadows position={[0, -CH / 2 - 0.08, 0]} opacity={0.55} blur={2.4} scale={7} far={2} />
      <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={2.8} maxDistance={7} minPolarAngle={0.35} maxPolarAngle={1.65} autoRotate={autoRotate} autoRotateSpeed={0.9} enableDamping />
      <TouchPanY />
    </MatCtx.Provider>
  )
}

/* ------------------------------------------------------------------ */
/* Viewer with controls                                                */
/* ------------------------------------------------------------------ */

function Swatch({ color, label, active, onClick }: { color: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-105"
      style={{ borderColor: active ? 'var(--d-primary)' : 'var(--d-line)' }}
    >
      <span className="size-7 rounded-full border" style={{ background: color, borderColor: 'rgba(255,255,255,.25)' }} />
    </button>
  )
}

export default function Build3D({ build, onPick }: { build: Build; onPick: (c: Category) => void }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [finish, setFinish] = useState<string>(finishes[0].id)
  const [light, setLight] = useState<string>(lights[0].id)
  const [effect, setEffect] = useState<Effect>('static')
  const [glass, setGlass] = useState(true)
  const [exploded, setExploded] = useState(false)
  const [autoRotate, setAutoRotate] = useState(!reduced)
  const [hover, setHover] = useState<string | null>(null)
  const controls = useRef<OrbitControlsImpl | null>(null)

  // Only animate while the viewer is on screen.
  const box = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const filled = slots.filter((s) => build[s.cat]).length
  const fin = finishes.find((f) => f.id === finish)!
  const lit = lights.find((l) => l.id === light)!
  const summary = `3D preview of your build: ${filled} of ${slots.length} parts chosen, ${fin.label} case, ${effect === 'off' ? 'lighting off' : effect === 'rainbow' ? 'rainbow lighting' : `${lit.label.toLowerCase()} lighting`}.`

  return (
    <div className="overflow-hidden border" style={{ borderColor: 'var(--d-line)', borderRadius: 'var(--d-radius)', background: 'var(--d-bg)' }}>
      <div ref={box} className="relative aspect-[4/3] sm:aspect-[16/10]" style={{ background: 'radial-gradient(ellipse at 50% 35%, #1D2430 0%, #0B0E13 75%)' }}>
        <div role="img" aria-label={summary} className="absolute inset-0" style={{ cursor: hover ? 'pointer' : 'grab' }}>
          <Canvas
            frameloop={onScreen ? 'always' : 'never'}
            dpr={[1, 1.75]}
            camera={{ position: [2.9, 1.2, 3.75], fov: 34 }}
            gl={{ antialias: true, alpha: true }}
            fallback={<p className="p-6 text-[15px]" style={{ color: 'var(--d-muted)' }}>Your browser can’t show the 3D preview, but the planner below still works.</p>}
          >
            <Scene build={build} finish={fin.color} lightColor={lit.color} effect={effect} glass={glass} exploded={exploded} autoRotate={autoRotate} controls={controls} onHover={setHover} onPick={onPick} />
          </Canvas>
        </div>
        <p className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: 'rgba(14,17,22,.75)', color: 'var(--d-fg)' }}>
          <LuRotate3D aria-hidden="true" /> Drag to rotate · tap a part
        </p>
        <p className="pointer-events-none absolute top-3 right-3 rounded-full px-3 py-1.5 text-[13px] font-bold tabular-nums" style={{ background: 'rgba(14,17,22,.75)', color: 'var(--d-fg)' }}>
          {filled} / {slots.length} parts
        </p>
        {filled === 0 && !hover && (
          <p className="pointer-events-none absolute inset-x-6 bottom-4 text-center text-[14px] font-semibold" style={{ color: 'var(--d-muted)' }}>
            Pick parts below — or start from a preset — and watch the PC come together.
          </p>
        )}
        <p aria-live="polite" className="pointer-events-none absolute right-3 bottom-3 left-3 truncate rounded-[var(--d-radius)] px-3 py-2 text-[14px] font-semibold transition-opacity" style={{ background: 'rgba(14,17,22,.82)', color: 'var(--d-fg)', opacity: hover ? 1 : 0 }}>
          {hover ?? ''}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 border-t p-4 md:grid-cols-2 md:p-5" style={{ borderColor: 'var(--d-line)' }}>
        <fieldset>
          <legend className="text-[14px] font-semibold">
            Case finish <span style={{ color: 'var(--d-muted)' }}>· {fin.label}</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {finishes.map((f) => (
              <Swatch key={f.id} color={f.color} label={`${f.label} case`} active={finish === f.id} onClick={() => setFinish(f.id)} />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[14px] font-semibold">
            Lighting colour <span style={{ color: 'var(--d-muted)' }}>· {effect === 'rainbow' ? 'Rainbow' : lit.label}</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {lights.map((l) => (
              <Swatch
                key={l.id}
                color={l.color}
                label={`${l.label} lighting`}
                active={light === l.id && effect !== 'rainbow'}
                onClick={() => {
                  setLight(l.id)
                  if (effect === 'rainbow' || effect === 'off') setEffect('static')
                }}
              />
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[14px] font-semibold">Lighting effect</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {effects.map((e) => (
              <FilterChip key={e.id} active={effect === e.id} onClick={() => setEffect(e.id)}>
                {e.label}
              </FilterChip>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[14px] font-semibold">View</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <FilterChip active={exploded} onClick={() => setExploded((v) => !v)}>
              Exploded view
            </FilterChip>
            <FilterChip active={glass} onClick={() => setGlass((v) => !v)}>
              Glass panel
            </FilterChip>
            <FilterChip active={autoRotate} onClick={() => setAutoRotate((v) => !v)}>
              Auto-rotate
            </FilterChip>
            <FilterChip active={false} onClick={() => controls.current?.reset()}>
              <LuRotateCcw aria-hidden="true" className="mr-2" /> Reset view
            </FilterChip>
          </div>
        </fieldset>
      </div>
    </div>
  )
}
