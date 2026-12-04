/**
 * ScrollExpand — vanilla JS port of React Bits' ScrollExpand component.
 * Creates a cinematic scroll-driven frame expansion effect.
 *
 * Usage:
 *   import { mountScrollExpand } from './ScrollExpand.js'
 *   mountScrollExpand(containerEl, { src: '/hero.jpg', title: 'Hello', ... })
 */

import './ScrollExpand.css'

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1)
  return t * t * (3 - 2 * t)
}

export function mountScrollExpand(container, options = {}) {
  const {
    src = '',
    mediaType = 'image',
    poster = '',
    alt = '',
    title = '',
    scrollHint = '',
    startWidth = 42,
    startHeight = 58,
    startRadius = 24,
    endRadius = 0,
    mediaZoom = 1.35,
    scrollDistance = 1.2,
    holdDistance = 0.35,
    smoothing = 0.1,
    overlayScrim = 0.45,
    useWindowScroll = false,
    enabled = true,
    overlayHTML = '',
    className = '',
  } = options

  // Build DOM
  const root = document.createElement('div')
  root.className = `scroll-expand ${useWindowScroll ? '' : 'scroll-expand--scroller'} ${className}`.trim()

  const mediaTag = mediaType === 'video'
    ? `<video class="scroll-expand__media" src="${src}" poster="${poster}" autoplay muted loop playsinline></video>`
    : `<img class="scroll-expand__media" src="${src}" alt="${alt}" draggable="false" />`

  root.innerHTML = `
    <div class="scroll-expand__track">
      <div class="scroll-expand__stage">
        <div class="scroll-expand__frame">
          ${mediaTag}
          <div class="scroll-expand__scrim"></div>
          ${overlayHTML ? `<div class="scroll-expand__overlay">${overlayHTML}</div>` : ''}
        </div>
        ${title ? `<div class="scroll-expand__title">${title}</div>` : ''}
        ${scrollHint ? `<div class="scroll-expand__hint">${scrollHint}</div>` : ''}
      </div>
    </div>
  `

  container.appendChild(root)

  // Refs
  const track = root.querySelector('.scroll-expand__track')
  const stage = root.querySelector('.scroll-expand__stage')
  const frame = root.querySelector('.scroll-expand__frame')
  const media = root.querySelector('.scroll-expand__media')
  const scrim = root.querySelector('.scroll-expand__scrim')
  const titleEl = root.querySelector('.scroll-expand__title')
  const hintEl = root.querySelector('.scroll-expand__hint')
  const overlayEl = root.querySelector('.scroll-expand__overlay')

  const cfg = { startWidth, startHeight, startRadius, endRadius, mediaZoom, scrollDistance, holdDistance, smoothing, overlayScrim, useWindowScroll, enabled }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let raf = 0
  let current = 0
  let target = 0
  let stageH = 0
  let running = false

  function applyProgress(p) {
    if (!frame || !media) return
    const e = smoothstep(0, 1, p)

    const w = cfg.startWidth + (100 - cfg.startWidth) * e
    const h = cfg.startHeight + (100 - cfg.startHeight) * e
    const ix = Math.max(0, (100 - w) / 2)
    const iy = Math.max(0, (100 - h) / 2)
    const r = cfg.startRadius + (cfg.endRadius - cfg.startRadius) * e
    frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`

    media.style.transform = `scale(${cfg.mediaZoom + (1 - cfg.mediaZoom) * e})`

    if (scrim) scrim.style.opacity = `${cfg.overlayScrim * e}`

    if (titleEl) {
      const out = smoothstep(0.4, 0.88, p)
      titleEl.style.opacity = `${1 - out}`
      titleEl.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`
    }

    if (hintEl) {
      const gone = smoothstep(0, 0.12, p)
      hintEl.style.opacity = `${1 - gone}`
      hintEl.style.transform = `translate3d(0, ${8 * gone}px, 0)`
    }

    if (overlayEl) {
      const inn = smoothstep(0.68, 1, p)
      overlayEl.style.opacity = `${inn}`
      overlayEl.style.transform = `translate3d(0, ${18 * (1 - inn)}px, 0)`
    }
  }

  function measure() {
    stageH = cfg.useWindowScroll ? window.innerHeight : root.clientHeight
    if (stageH <= 0) return
    stage.style.height = `${stageH}px`
    track.style.height = `${stageH * (1 + Math.max(0, cfg.scrollDistance) + Math.max(0, cfg.holdDistance))}px`

    const w = root.clientWidth || stageH
    stage.style.setProperty('--se-title-size', `${clamp(w * 0.075, 20, 84)}px`)
  }

  function readProgress() {
    if (!cfg.enabled) return 1
    const span = stageH * Math.max(0.01, cfg.scrollDistance)
    if (cfg.useWindowScroll) {
      const top = track.getBoundingClientRect().top
      return clamp(-top / span, 0, 1)
    }
    return clamp(root.scrollTop / span, 0, 1)
  }

  function tick() {
    const k = cfg.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * cfg.smoothing))
    current += (target - current) * k
    if (Math.abs(target - current) < 0.0004) {
      current = target
      running = false
    }
    applyProgress(current)
    raf = running ? requestAnimationFrame(tick) : 0
  }

  function kick() {
    if (running) return
    running = true
    if (!raf) raf = requestAnimationFrame(tick)
  }

  function onScroll() {
    target = readProgress()
    if (cfg.smoothing <= 0 || reduceMotion) {
      current = target
      applyProgress(current)
      return
    }
    kick()
  }

  function onResize() {
    measure()
    target = readProgress()
    current = target
    applyProgress(current)
  }

  // Init
  measure()
  target = readProgress()
  current = target
  applyProgress(current)

  const scroller = useWindowScroll ? window : root
  scroller.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  const ro = new ResizeObserver(onResize)
  ro.observe(root)

  // Return cleanup
  return () => {
    if (raf) cancelAnimationFrame(raf)
    scroller.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onResize)
    ro.disconnect()
    root.remove()
  }
}
