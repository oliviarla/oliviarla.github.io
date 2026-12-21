<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { APPEARANCE_EVENT } from '../appearance'
import { usePrefersReducedMotion, useVisibleRaf } from './motion'
import { makeShape, projectPoints, type ShapeKind } from './pointClouds'

const props = defineProps<{ kind: ShapeKind }>()
const canvas = ref<HTMLCanvasElement | null>(null)
const reduced = usePrefersReducedMotion()
// The --pf-dot token: light grey on the black tile in dark, near-black on the light tile. Read again on a mode change.
let ink = 'gray'
function readInk() { if (canvas.value) ink = getComputedStyle(canvas.value).getPropertyValue('--pf-dot').trim() || ink }
const BUCKETS = 6

let base: Float32Array | null = null
let out: Float32Array | null = null
let t0 = 0
let ro: ResizeObserver | null = null
const buckets: number[][] = Array.from({ length: BUCKETS }, () => [])

function resize() {
  const cv = canvas.value
  if (!cv) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr)
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
}

function draw(t: number) {
  const cv = canvas.value
  const ctx = cv?.getContext('2d')
  if (!cv || !ctx || !base || !out) return
  const w = cv.clientWidth, h = cv.clientHeight
  if (w < 2) return
  const dpr = cv.width / w
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  projectPoints(base, props.kind, t, out)
  const scale = Math.min(w, h) * 0.34, ox = w / 2, oy = h / 2
  for (const b of buckets) b.length = 0
  for (let j = 0; j < out.length; j += 3) {
    const d = out[j + 2]
    buckets[(d * BUCKETS) | 0].push(ox + out[j] * scale, oy + out[j + 1] * scale, (0.45 + d * 1.5) * 0.85)
  }
  ctx.fillStyle = ink
  buckets.forEach((arr, b) => {
    if (!arr.length) return
    ctx.globalAlpha = 0.12 + ((b + 0.5) / BUCKETS) * 0.8 // nearer points are darker
    ctx.beginPath()
    for (let q = 0; q < arr.length; q += 3) {
      ctx.moveTo(arr[q] + arr[q + 2], arr[q + 1])
      ctx.arc(arr[q], arr[q + 1], arr[q + 2], 0, Math.PI * 2)
    }
    ctx.fill()
  })
  ctx.globalAlpha = 1
}

function onAppearance() { readInk(); draw(reduced.value ? 0 : (performance.now() - t0) / 1000) }

onMounted(() => {
  readInk()
  window.addEventListener(APPEARANCE_EVENT, onAppearance)
  base = makeShape(props.kind)
  out = new Float32Array(base.length)
  t0 = performance.now()
  resize()
  draw(0)
  ro = new ResizeObserver(() => { resize(); if (reduced.value) draw(0) })
  if (canvas.value) ro.observe(canvas.value)
})
onBeforeUnmount(() => { ro?.disconnect(); window.removeEventListener(APPEARANCE_EVENT, onAppearance) })

// Under reduced motion the tile keeps the single frame drawn at t = 0.
useVisibleRaf(canvas, (now) => { if (!reduced.value) draw((now - t0) / 1000) })
</script>

<template>
  <canvas ref="canvas" class="pf-pc" aria-hidden="true"></canvas>
</template>

<style scoped>
.pf-pc { position: absolute; inset: 0; width: 100%; height: 100%; display: block }
</style>
