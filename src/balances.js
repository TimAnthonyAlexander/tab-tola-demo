import { splitEqually } from './split.js'

// What each member gets back (positive) or owes (negative), in cents.
export function balances(group) {
  const result = Object.fromEntries(group.members.map((member) => [member, 0]))

  for (const expense of group.expenses) {
    result[expense.paidBy] += expense.cents
    for (const { person, cents } of splitEqually(expense.cents, expense.splitBetween)) {
      result[person] -= cents
    }
  }

  return result
}

// A list of payments that settles everyone up: who pays whom, and how much.
export function settleUp(group) {
  const entries = Object.entries(balances(group))
  const getsBack = entries
    .filter(([, cents]) => cents > 0)
    .map(([person, cents]) => ({ person, cents }))
    .sort((a, b) => b.cents - a.cents)
  const owes = entries
    .filter(([, cents]) => cents < 0)
    .map(([person, cents]) => ({ person, cents: -cents }))
    .sort((a, b) => b.cents - a.cents)

  const payments = []
  while (getsBack.length > 0 && owes.length > 0) {
    const to = getsBack[0]
    const from = owes[0]
    const cents = Math.min(to.cents, from.cents)

    payments.push({ from: from.person, to: to.person, cents })
    to.cents -= cents
    from.cents -= cents

    if (to.cents === 0) getsBack.shift()
    if (from.cents === 0) owes.shift()
  }

  return payments
}
