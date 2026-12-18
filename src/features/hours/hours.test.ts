import { test } from 'vitest'
import assert from 'node:assert/strict'
import { isOpen, schedule } from './hours'

test('uses the restaurant time zone and an exclusive closing time', () => {
  assert.equal(schedule.full, 'Miércoles a sábado · 19:00 a 22:00')
  assert.equal(schedule.closed, 'Domingo, lunes y martes · Cerrado')
  for (const [instant, expected] of [
    ['2026-12-14T23:00:00Z', false],
    ['2026-12-15T22:00:00Z', false],
    ['2026-12-16T21:59:59Z', false],
    ['2026-12-16T22:00:00Z', true],
    ['2026-12-17T00:59:59Z', true],
    ['2026-12-17T01:00:00Z', false],
    ['2026-12-20T00:30:00Z', true],
    ['2026-12-20T23:00:00Z', false],
  ] as const)
    assert.equal(isOpen(new Date(instant)), expected, instant)
})
