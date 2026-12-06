import { test } from 'node:test'
import assert from 'node:assert/strict'
import { balances, settleUp } from '../src/balances.js'

const group = {
  members: ['Ana', 'Ben'],
  expenses: [
    { description: 'Groceries', cents: 4000, paidBy: 'Ana', splitBetween: ['Ana', 'Ben'] },
    { description: 'Pizza', cents: 2000, paidBy: 'Ben', splitBetween: ['Ana', 'Ben'] },
  ],
}

test('works out who gets back and who owes', () => {
  assert.deepEqual(balances(group), { Ana: 1000, Ben: -1000 })
})

test('settles everyone up', () => {
  assert.deepEqual(settleUp(group), [{ from: 'Ben', to: 'Ana', cents: 1000 }])
})
