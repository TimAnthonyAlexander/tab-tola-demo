// Splits an amount equally between people.
// Returns each person's share in cents, in the order given.
export function splitEqually(totalCents, people) {
  const share = Math.floor(totalCents / people.length)
  return people.map((person) => ({ person, cents: share }))
}
