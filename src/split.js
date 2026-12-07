// Splits an amount equally between people.
// Returns each person's share in cents, in the order given.
// Any remainder (extra cents) is distributed to the first people in the list.
export function splitEqually(totalCents, people) {
  const share = Math.floor(totalCents / people.length)
  const remainder = totalCents % people.length
  return people.map((person, index) => ({
    person,
    cents: share + (index < remainder ? 1 : 0),
  }))
}
