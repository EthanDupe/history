/*
React single-file app: 3D Interactive Website — History of the French Revolution
- Default export: <FrenchRevolutionApp />
- Uses: React, react-three-fiber (@react-three/fiber), @react-three/drei, framer-motion, tailwindcss

How to use:
1. Create a new React app (Vite recommended). `npm create vite@latest my-app --template react`
2. Install deps: `npm i three @react-three/fiber @react-three/drei framer-motion` + tailwind setup.
3. Drop this file into `src/App.jsx` (or adapt). Add assets (images/audio/3D models) into `public/assets` and update paths.
4. Run: `npm run dev`.

Notes:
- This is a single-file demo scaffold: timeline panels, interactive 3D diorama, info cards, hotspots, narration controls.
- Replace placeholder textures and models with your chosen media. GLTF/GLB models can be loaded with <primitive /> or <useGLTF /> from drei.
*/

import React, { useRef, useState, Suspense, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, useTexture, Float, Billboard } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'

export default function FrenchRevolutionApp() {
  const [selected, setSelected] = useState(null)
  const [narrationOn, setNarrationOn] = useState(false)

  const events = useMemo(() => [
    { id: 'estates', title: 'Estates General (1789)', pos: [-3, 1.2, 0], short: 'Economic crisis forces Louis XVI to call the Estates-General.', long: 'In May 1789 the Estates-General met at Versailles...' },
    { id: 'bastille', title: 'Storming of the Bastille (14 Jul 1789)', pos: [0, 0.8, -1.5], short: 'Parisians storm the Bastille — symbol of royal authority.', long: 'On 14 July 1789 a crowd attacked the Bastille...'},
    { id: 'declaration', title: 'Declaration of the Rights (Aug 1789)', pos: [3, 1.4, 0.5], short: 'The National Assembly proclaims rights and reforms.', long: 'The Declaration of the Rights of Man and of the Citizen...' }
  ], [])

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <div className="md:w-1/3 p-4 bg-gradient-to-b from-gray-100 to-white">
        <h1 className="text-2xl font-semibold">The French Revolution — Interactive 3D</h1>
        <p className="mt-2 text-sm text-gray-700">Explore key events in 3D. Click hotspots to open details, use timeline to jump.</p>

        <div className="mt-4 space-y-3">
          {events.map(e => (
            <button key={e.id} onClick={() => setSelected(e)} className="w-full text-left p-3 bg-white rounded shadow hover:shadow-md">
              <div className="font-medium">{e.title}</div>
              <div className="text-xs text-gray-500">{e.short}</div>
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button onClick={() => setNarrationOn(s => !s)} className="px-3 py-2 rounded bg-blue-600 text-white">{narrationOn ? 'Pause Narration' : 'Play Narration'}</button>
          <button onClick={() => { setSelected(null); setNarrationOn(false) }} className="px-3 py-2 rounded border">Reset</button>
        </div>

        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="mt-6">
          <h2 className="text-lg font-medium">About</h2>
          <p className="text-sm text-gray-600 mt-2">This demo visualizes major moments (Estates, Bastille, Declaration). It uses simple geometries to represent scenes; replace with models for richer visuals.</p>
        </motion.div>

        <AnimatePresence>
          {selected && (
            <motion.div initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} exit={{y:20, opacity:0}} className="mt-6 bg-white rounded p-4 shadow-lg">
              <h3 className="font-semibold">{selected.title}</h3>
              <p className="text-sm text-gray-700 mt-2">{selected.long}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => setSelected(null)} className="px-2 py-1 border rounded">Close</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      <div className="md:flex-1 h-[80vh] md:h-screen bg-gradient-to-b from-indigo-50 to-white">
        <Canvas camera={{ position: [0, 2, 7], fov: 50 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 5]} intensity={0.8} />
          <Suspense fallback={null}>
            <Scene events={events} onSelect={setSelected} selected={selected} narrationOn={narrationOn} />
          </Suspense>
          <OrbitControls enablePan={true} enableZoom={true} />
        </Canvas>
      </div>
    </div>
  )
}

function Scene({ events, onSelect, selected, narrationOn }) {
  return (
    <group>
      <Ground />

      {/* Stylized 3D panels for each event */}
      {events.map((e, i) => (
        <EventPanel key={e.id} data={e} index={i} isActive={selected?.id === e.id} onClick={() => onSelect(e)} />
      ))}

      {/* A floating info orb with short timeline */}
      <Float floatIntensity={1} rotationIntensity={0.6}>
        <Billboard position={[0, 3.5, -1]} follow={true} lockX={false} lockY={true} lockZ={false}>
          <Html center>
            <div className="bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg max-w-xs text-sm">
              <strong>Timeline</strong>
              <div className="mt-2 text-xs text-gray-700">1789 — Estates General → Bastille → Rights</div>
            </div>
          </Html>
        </Billboard>
      </Float>

      {/* Optional narration: plays short audio cues on toggles (placeholder) */}
      <NarrationController enabled={narrationOn} events={events} />
    </group>
  )
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color={'#f7fafc'} />
    </mesh>
  )
}

function EventPanel({ data, index, isActive, onClick }) {
  const ref = useRef()
  useFrame((state, delta) => {
    if (!ref.current) return
    // gentle bobbing animation
    ref.current.rotation.y += delta * 0.1
    ref.current.position.y += Math.sin(state.clock.elapsedTime + index) * 0.001
  })

  // placeholder texture: you can replace with real event image texture
  const texture = useTexture({})

  return (
    <group position={data.pos}>
      <Float floatIntensity={0.6} rotationIntensity={0.4}>
        <mesh ref={ref} onClick={onClick} castShadow>
          <boxGeometry args={[1.6, 1, 0.2]} />
          <meshStandardMaterial color={isActive ? '#fde68a' : '#ffffff'} roughness={0.6} metalness={0.1} />
        </mesh>

        <Html distanceFactor={6} position={[0, 0.75, 0]} center>
          <div className={`w-40 p-2 rounded shadow-md cursor-pointer ${isActive ? 'border-2 border-yellow-400' : 'border'}`} onClick={onClick}>
            <div className="text-sm font-semibold">{data.title}</div>
            <div className="text-xs text-gray-600 mt-1">{data.short}</div>
          </div>
        </Html>

        {/* hotspot marker */}
        <mesh position={[0, 0.6, 0]}> 
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial emissive={'#ef4444'} emissiveIntensity={isActive ? 1.2 : 0.6} />
        </mesh>
      </Float>
    </group>
  )
}

function NarrationController({ enabled, events }) {
  // Simple demo narration using WebAudio API or <audio>. Here we just simulate via console logs.
  React.useEffect(() => {
    if (!enabled) return
    // In production: play sequential audio clips or TTS for each event
    let i = 0
    const playNext = () => {
      if (i >= events.length) return
      console.log('Narration:', events[i].title)
      // trigger visual highlight through DOM events or state (omitted here for brevity)
      i++
      setTimeout(playNext, 4500)
    }
    playNext()
  }, [enabled, events])

  return null
}

/*
Accessibility & performance tips:
- Add alternate text and transcript for narration audio.
- Lazy-load heavy GLTF models only when user clicks the panel.
- Use low-poly placeholders and LOD for mobile.
- Provide keyboard navigation to focus & open panels.

Deployment:
- Build with `npm run build` and host on Netlify/Vercel/GitHub Pages.
- For analytics and content edits, wire the timeline data to a small headless CMS or JSON file.
*/
