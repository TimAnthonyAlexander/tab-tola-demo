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
