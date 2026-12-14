import { expect, it } from 'vitest'
import { charOpacities, isTitleInView, splitTitle, statementProgress } from './reveal'

it('splits titles into words and staggers characters', () => {
  const w = splitTitle('Server Engineer')
  expect(w).toHaveLength(2)
  expect(w[0].chars[0]).toEqual({ ch: 'S', delay: '0.000s' })
  expect(w[1].chars[0]).toEqual({ ch: 'E', delay: '0.192s' })
})
it('splits Korean by syllable', () => {
  expect(splitTitle('오래 버티는').map((x) => x.chars.map((c) => c.ch))).toEqual([['오', '래'], ['버', '티', '는']])
})
it('detects titles entering the bottom 10% of the viewport', () => {
  expect(isTitleInView(899, 1000, 1000)).toBe(true)
  expect(isTitleInView(900, 1000, 1000)).toBe(false)
  expect(isTitleInView(-500, 0, 1000)).toBe(false)
})
it('clamps statement progress to [0,1]', () => {
  expect(statementProgress(5000, 750, 1000)).toBe(0)
  expect(statementProgress(-5000, 750, 1000)).toBe(1)
  expect(statementProgress(320, 750, 1000)).toBeCloseTo(0.5)
})
it('reveals characters in order, with a floor', () => {
  const text = '보이지 않는 곳에서, 오래.'
  expect(charOpacities(text, 0).flat().every((c) => c.o === 0.16)).toBe(true)
  expect(charOpacities(text, 1).flat().every((c) => c.o === 1)).toBe(true)
  for (const p of [0.2, 0.5, 0.8]) {
    const o = charOpacities(text, p).flat().map((c) => c.o)
    expect(o.every((v, i) => i === 0 || v <= o[i - 1])).toBe(true)
  }
  expect(charOpacities(text, 0.5).flat().map((c) => c.ch).join('')).toBe(text.replace(/ /g, ''))
})
