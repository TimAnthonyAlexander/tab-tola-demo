import { test } from 'node:test'
import assert from 'node:assert/strict'
import { splitEqually } from '../src/split.js'

test('splits an amount equally', () => {
  assert.deepEqual(splitEqually(900, ['Ana', 'Ben', 'Cleo']), [
    { person: 'Ana', cents: 300 },
    { person: 'Ben', cents: 300 },
    { person: 'Cleo', cents: 300 },
  ])
})

test('distributes remainder across first people', () => {
  assert.deepEqual(splitEqually(1000, ['Ana', 'Ben', 'Cleo']), [
    { person: 'Ana', cents: 334 },
    { person: 'Ben', cents: 333 },
    { person: 'Cleo', cents: 333 },
  ])
})
