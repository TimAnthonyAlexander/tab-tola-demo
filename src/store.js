import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Everything lives in one JSON file: data/tab.json.
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'tab.json')

function load() {
  if (!existsSync(file)) return { groups: [] }
  return JSON.parse(readFileSync(file, 'utf8'))
}

function save(data) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(data, null, 2))
}

export function listGroups() {
  return load().groups.map(({ id, name, members }) => ({ id, name, members }))
}

export function getGroup(id) {
  return load().groups.find((group) => group.id === id) ?? null
}

export function createGroup(name, members) {
  const data = load()
  const group = { id: randomUUID(), name, members, expenses: [] }
  data.groups.push(group)
  save(data)
  return group
}

export function addExpense(groupId, { description, cents, paidBy, splitBetween }) {
  const data = load()
  const group = data.groups.find((g) => g.id === groupId)
  if (!group) return null

  const expense = {
    id: randomUUID(),
    description,
    cents,
    paidBy,
    splitBetween,
    createdAt: new Date().toISOString(),
  }
  group.expenses.push(expense)
  save(data)
  return expense
}
