import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatAmount, parseAmount } from '../src/money.js'

test('parses an amount into cents', () => {
  assert.equal(parseAmount('10.50'), 1050)
  assert.equal(parseAmount('42'), 4200)
})

test('rejects text that is not an amount', () => {
  assert.equal(parseAmount('lunch'), null)
})

test('formats cents as euros', () => {
  assert.equal(formatAmount(1050), '€10.50')
})
