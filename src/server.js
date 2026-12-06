import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { balances, settleUp } from './balances.js'
import { parseAmount } from './money.js'
import { addExpense, createGroup, getGroup, listGroups } from './store.js'

const port = Number(process.env.PORT ?? 3000)
const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

async function readBody(req) {
  let text = ''
  for await (const chunk of req) text += chunk
  return text ? JSON.parse(text) : {}
}

async function handleApi(req, res, path) {
  if (req.method === 'GET' && path === '/api/groups') {
    return send(res, 200, listGroups())
  }

  if (req.method === 'POST' && path === '/api/groups') {
    const { name, members } = await readBody(req)
    if (!name || !Array.isArray(members) || members.length < 2) {
      return send(res, 422, { error: 'A group needs a name and at least two members.' })
    }
    return send(res, 201, createGroup(name.trim(), members.map((m) => m.trim())))
  }

  const groupMatch = path.match(/^\/api\/groups\/([\w-]+)$/)
  if (req.method === 'GET' && groupMatch) {
    const group = getGroup(groupMatch[1])
    if (!group) return send(res, 404, { error: 'No such group.' })
    return send(res, 200, { ...group, balances: balances(group), payments: settleUp(group) })
  }

  const expenseMatch = path.match(/^\/api\/groups\/([\w-]+)\/expenses$/)
  if (req.method === 'POST' && expenseMatch) {
    const group = getGroup(expenseMatch[1])
    if (!group) return send(res, 404, { error: 'No such group.' })

    const { description, amount, paidBy, splitBetween } = await readBody(req)
    const cents = parseAmount(amount)
    if (!description || cents === null) {
      return send(res, 422, { error: 'An expense needs a description and an amount.' })
    }
    if (!group.members.includes(paidBy)) {
      return send(res, 422, { error: 'The person who paid must be in the group.' })
    }
    if (!Array.isArray(splitBetween) || splitBetween.length === 0
      || !splitBetween.every((person) => group.members.includes(person))) {
      return send(res, 422, { error: 'Split the expense between people in the group.' })
    }

    return send(res, 201, addExpense(group.id, { description: description.trim(), cents, paidBy, splitBetween }))
  }

  return send(res, 404, { error: 'Not found.' })
}

const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname

  try {
    if (path.startsWith('/api/')) return await handleApi(req, res, path)

    const file = path === '/' ? 'index.html' : path.slice(1)
    if (!types[extname(file)] || file.includes('..')) {
      res.writeHead(404)
      return res.end()
    }
    const content = await readFile(join(publicDir, file))
    res.writeHead(200, { 'Content-Type': types[extname(file)] })
    res.end(content)
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.writeHead(404)
      return res.end()
    }
    console.error(error)
    send(res, 500, { error: 'Something went wrong.' })
  }
})

server.listen(port, () => console.log(`Tab is running on http://localhost:${port}`))
