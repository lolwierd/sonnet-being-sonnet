'use client'

import { useEffect, useRef, useState } from 'react'

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [particles, setParticles] = useState<Array<{
    x: number
    y: number
    vx: number
    vy: number
    size: number
    color: string
    life: number
  }>>([])
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [mode, setMode] = useState<'attract' | 'repel' | 'rainbow'>('attract')
  const [showControls, setShowControls] = useState(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      setParticles(prev => {
        const updated = prev
          .map(p => {
            const dx = mousePos.x - p.x
            const dy = mousePos.y - p.y
            const dist = Math.sqrt(dx * dx + dy * dy)
            const force = mode === 'repel' ? -0.5 : 0.5

            if (dist < 200 && dist > 0) {
              const angle = Math.atan2(dy, dx)
              p.vx += Math.cos(angle) * force
              p.vy += Math.sin(angle) * force
            }

            p.vx *= 0.95
            p.vy *= 0.95

            p.x += p.vx
            p.y += p.vy
            p.life -= 0.01

            if (p.x < 0 || p.x > canvas.width) p.vx *= -0.8
            if (p.y < 0 || p.y > canvas.height) p.vy *= -0.8

            p.x = Math.max(0, Math.min(canvas.width, p.x))
            p.y = Math.max(0, Math.min(canvas.height, p.y))

            return p
          })
          .filter(p => p.life > 0)

        return updated
      })

      particles.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.life
        ctx.fill()
        ctx.globalAlpha = 1
      })

      requestAnimationFrame(animate)
    }

    animate()
  }, [particles, mousePos, mode])

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY })

    const colors = mode === 'rainbow'
      ? [`hsl(${Math.random() * 360}, 70%, 60%)`]
      : ['#00f0ff', '#ff00f0', '#f0ff00', '#00ff00', '#ff6b00']

    for (let i = 0; i < 3; i++) {
      setParticles(prev => [...prev, {
        x: e.clientX + (Math.random() - 0.5) * 20,
        y: e.clientY + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 8 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      }])
    }
  }

  const handleClick = () => {
    const burst: Array<{
      x: number
      y: number
      vx: number
      vy: number
      size: number
      color: string
      life: number
    }> = []
    for (let i = 0; i < 30; i++) {
      const angle = (Math.PI * 2 * i) / 30
      const speed = 5
      burst.push({
        x: mousePos.x,
        y: mousePos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 6 + 3,
        color: mode === 'rainbow'
          ? `hsl(${(360 * i) / 30}, 80%, 60%)`
          : ['#ff0080', '#8000ff', '#00ff80', '#ffff00'][Math.floor(Math.random() * 4)],
        life: 1
      })
    }
    setParticles(prev => [...prev, ...burst])
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#000' }}>
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
        style={{ display: 'block' }}
      />

      {showControls && (
        <div style={{
          position: 'absolute',
          top: 20,
          left: 20,
          color: '#fff',
          fontFamily: 'monospace',
          fontSize: '14px',
          background: 'rgba(0,0,0,0.7)',
          padding: '15px',
          borderRadius: '8px',
          userSelect: 'none'
        }}>
          <div style={{ marginBottom: '10px', fontSize: '16px', fontWeight: 'bold' }}>
            ✨ PARTICLE PLAYGROUND ✨
          </div>
          <div style={{ marginBottom: '8px' }}>Move mouse: Create particles</div>
          <div style={{ marginBottom: '15px' }}>Click: Burst effect</div>

          <div style={{ marginBottom: '8px' }}>Mode:</div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '15px' }}>
            <button
              onClick={() => setMode('attract')}
              style={{
                padding: '8px 12px',
                background: mode === 'attract' ? '#00f0ff' : '#333',
                color: mode === 'attract' ? '#000' : '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontFamily: 'monospace'
              }}
            >
              Attract
            </button>
            <button
              onClick={() => setMode('repel')}
              style={{
                padding: '8px 12px',
                background: mode === 'repel' ? '#ff00f0' : '#333',
                color: mode === 'repel' ? '#000' : '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontFamily: 'monospace'
              }}
            >
              Repel
            </button>
            <button
              onClick={() => setMode('rainbow')}
              style={{
                padding: '8px 12px',
                background: mode === 'rainbow' ? 'linear-gradient(90deg, #ff0080, #8000ff, #00ff80)' : '#333',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontFamily: 'monospace'
              }}
            >
              Rainbow
            </button>
          </div>

          <button
            onClick={() => setShowControls(false)}
            style={{
              padding: '6px 10px',
              background: '#555',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontSize: '12px'
            }}
          >
            Hide Controls
          </button>
        </div>
      )}

      {!showControls && (
        <button
          onClick={() => setShowControls(true)}
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            padding: '10px',
            background: 'rgba(0,0,0,0.7)',
            color: '#fff',
            border: '1px solid #444',
            borderRadius: '4px',
            cursor: 'pointer',
            fontFamily: 'monospace'
          }}
        >
          ⚙️
        </button>
      )}
    </div>
  )
}
