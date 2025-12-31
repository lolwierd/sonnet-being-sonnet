'use client'

import { useEffect, useRef, useState } from 'react'

interface Organism {
  x: number
  y: number
  age: number
  maxAge: number
  type: 'flower' | 'spiral' | 'web' | 'star' | 'pulse'
  hue: number
  size: number
  rotation: number
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [organisms, setOrganisms] = useState<Organism[]>([])
  const [selectedType, setSelectedType] = useState<Organism['type']>('flower')
  const animationRef = useRef<number>()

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

    const drawFlower = (org: Organism, progress: number) => {
      const petals = 8
      const radius = org.size * progress

      for (let i = 0; i < petals; i++) {
        const angle = (Math.PI * 2 * i) / petals + org.rotation
        const petalX = org.x + Math.cos(angle) * radius
        const petalY = org.y + Math.sin(angle) * radius

        ctx.beginPath()
        ctx.arc(petalX, petalY, radius * 0.4, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${org.hue}, 70%, 60%, ${0.6 * (1 - progress)})`
        ctx.fill()
      }

      ctx.beginPath()
      ctx.arc(org.x, org.y, radius * 0.3, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${(org.hue + 60) % 360}, 80%, 70%, 0.8)`
      ctx.fill()
    }

    const drawSpiral = (org: Organism, progress: number) => {
      const points = 100
      ctx.beginPath()

      for (let i = 0; i < points * progress; i++) {
        const angle = (i / points) * Math.PI * 6 + org.rotation
        const radius = (i / points) * org.size * progress
        const x = org.x + Math.cos(angle) * radius
        const y = org.y + Math.sin(angle) * radius

        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }

      ctx.strokeStyle = `hsla(${org.hue}, 80%, 60%, ${0.7 * (1 - progress * 0.5)})`
      ctx.lineWidth = 3
      ctx.stroke()
    }

    const drawWeb = (org: Organism, progress: number) => {
      const lines = 12
      const radius = org.size * progress

      for (let i = 0; i < lines; i++) {
        const angle = (Math.PI * 2 * i) / lines + org.rotation
        ctx.beginPath()
        ctx.moveTo(org.x, org.y)
        ctx.lineTo(
          org.x + Math.cos(angle) * radius,
          org.y + Math.sin(angle) * radius
        )
        ctx.strokeStyle = `hsla(${org.hue}, 60%, 50%, ${0.4 * (1 - progress)})`
        ctx.lineWidth = 2
        ctx.stroke()
      }

      for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath()
        ctx.arc(org.x, org.y, (radius / 3) * ring, 0, Math.PI * 2)
        ctx.strokeStyle = `hsla(${org.hue}, 60%, 50%, ${0.3 * (1 - progress)})`
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }

    const drawStar = (org: Organism, progress: number) => {
      const points = 5
      const outerRadius = org.size * progress
      const innerRadius = outerRadius * 0.4

      ctx.beginPath()
      for (let i = 0; i < points * 2; i++) {
        const angle = (Math.PI * i) / points + org.rotation
        const radius = i % 2 === 0 ? outerRadius : innerRadius
        const x = org.x + Math.cos(angle) * radius
        const y = org.y + Math.sin(angle) * radius

        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()

      ctx.fillStyle = `hsla(${org.hue}, 80%, 60%, ${0.5 * (1 - progress * 0.7)})`
      ctx.fill()
      ctx.strokeStyle = `hsla(${org.hue + 30}, 90%, 70%, ${0.8 * (1 - progress * 0.5)})`
      ctx.lineWidth = 2
      ctx.stroke()
    }

    const drawPulse = (org: Organism, progress: number) => {
      const rings = 5

      for (let i = 0; i < rings; i++) {
        const ringProgress = (progress * rings - i) / rings
        if (ringProgress > 0 && ringProgress < 1) {
          const radius = org.size * ringProgress
          const alpha = (1 - ringProgress) * 0.6

          ctx.beginPath()
          ctx.arc(org.x, org.y, radius, 0, Math.PI * 2)
          ctx.strokeStyle = `hsla(${org.hue}, 70%, 60%, ${alpha})`
          ctx.lineWidth = 4
          ctx.stroke()
        }
      }
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.02)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      setOrganisms(prev => {
        const updated = prev.map(org => ({
          ...org,
          age: org.age + 1,
          rotation: org.rotation + 0.01
        })).filter(org => org.age < org.maxAge)

        return updated
      })

      organisms.forEach(org => {
        const progress = org.age / org.maxAge

        switch (org.type) {
          case 'flower':
            drawFlower(org, progress)
            break
          case 'spiral':
            drawSpiral(org, progress)
            break
          case 'web':
            drawWeb(org, progress)
            break
          case 'star':
            drawStar(org, progress)
            break
          case 'pulse':
            drawPulse(org, progress)
            break
        }
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [organisms])

  const handleClick = (e: React.MouseEvent) => {
    const newOrganism: Organism = {
      x: e.clientX,
      y: e.clientY,
      age: 0,
      maxAge: 200,
      type: selectedType,
      hue: Math.random() * 360,
      size: 60 + Math.random() * 80,
      rotation: Math.random() * Math.PI * 2
    }

    setOrganisms(prev => [...prev, newOrganism])
  }

  const types: Array<{ type: Organism['type']; label: string; emoji: string }> = [
    { type: 'flower', label: 'Flower', emoji: '🌸' },
    { type: 'spiral', label: 'Spiral', emoji: '🌀' },
    { type: 'web', label: 'Web', emoji: '🕸️' },
    { type: 'star', label: 'Star', emoji: '⭐' },
    { type: 'pulse', label: 'Pulse', emoji: '💫' }
  ]

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{ display: 'block', cursor: 'crosshair' }}
      />

      <div style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '10px',
        background: 'rgba(0, 0, 0, 0.8)',
        padding: '15px 20px',
        borderRadius: '50px',
        backdropFilter: 'blur(10px)'
      }}>
        {types.map(({ type, label, emoji }) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            style={{
              padding: '12px 20px',
              background: selectedType === type
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : 'rgba(255, 255, 255, 0.1)',
              color: '#fff',
              border: selectedType === type ? '2px solid #fff' : '2px solid transparent',
              borderRadius: '25px',
              cursor: 'pointer',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '14px',
              fontWeight: selectedType === type ? 'bold' : 'normal',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              transform: selectedType === type ? 'scale(1.05)' : 'scale(1)'
            }}
            onMouseEnter={(e) => {
              if (selectedType !== type) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
              }
            }}
            onMouseLeave={(e) => {
              if (selectedType !== type) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
              }
            }}
          >
            <span>{emoji}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div style={{
        position: 'absolute',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '14px',
        textAlign: 'center',
        pointerEvents: 'none'
      }}>
        Click anywhere to plant
      </div>
    </div>
  )
}
