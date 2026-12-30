import { useState } from 'react'

const TURN = Math.PI * 2

// Rotation au doigt, avec un peu d'élan. Tant qu'on n'y touche pas, la vue oscille doucement.
const createOrbit = (start) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let angle = start
  let speed = 0
  let clock = 0
  let touched = false
  let drag = null

  const show = (element) => element.setAttribute('aria-valuenow', String(Math.round((((angle % TURN) + TURN) % TURN) * (360 / TURN))))
  const release = () => {
    drag = null
  }
  return {
    step: (seconds) => {
      if (!touched) {
        clock += seconds
        return still ? angle : angle + Math.sin(clock * 0.7) * 0.28
      }
      if (!drag) {
        angle += speed * seconds
        speed *= Math.exp(-seconds * 3.2)
      }
      return angle
    },
    handlers: {
      onPointerDown: (event) => {
        if (!touched) angle += still ? 0 : Math.sin(clock * 0.7) * 0.28
        touched = true
        speed = 0
        drag = { x: event.clientX, at: event.timeStamp, moved: 0 }
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove: (event) => {
        if (!drag) return
        const change = -(event.clientX - drag.x) * 0.0105
        const seconds = Math.max(0.004, (event.timeStamp - drag.at) / 1000)
        angle += change
        speed = still ? 0 : Math.max(-9, Math.min(9, speed * 0.6 + (change / seconds) * 0.4))
        drag = { x: event.clientX, at: event.timeStamp }
        show(event.currentTarget)
      },
      onPointerUp: release,
      onPointerCancel: release,
      onKeyDown: (event) => {
        const way = { ArrowLeft: 1, ArrowRight: -1 }[event.key]
        if (!way) return
        event.preventDefault()
        touched = true
        speed = 0
        angle += way * (Math.PI / 12)
        show(event.currentTarget)
      },
    },
  }
}

// L'angle de départ ne compte qu'à l'ouverture : changer de geste garde l'angle choisi.
export const useOrbit = (start) => useState(() => createOrbit(start))[0]
