const $ = (selector) => document.querySelector(selector)
const euros = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' })
const money = (cents) => euros.format(cents / 100)

let currentGroupId = localStorage.getItem('group')

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
    body: options.body && JSON.stringify(options.body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error)
  return data
}

function showError(error) {
  $('#error').textContent = error ? error.message : ''
}

function item(text) {
  const li = document.createElement('li')
  li.textContent = text
  return li
}

async function loadGroups() {
  const groups = await api('/api/groups')
  const picker = $('#group-picker')
  picker.replaceChildren(...groups.map((group) => new Option(group.name, group.id)))
  picker.hidden = groups.length === 0

  if (!groups.some((group) => group.id === currentGroupId)) currentGroupId = groups[0]?.id ?? null
  picker.value = currentGroupId ?? ''
  await loadGroup()
}

async function loadGroup() {
  $('#group').hidden = !currentGroupId
  if (!currentGroupId) return
  localStorage.setItem('group', currentGroupId)

  const group = await api(`/api/groups/${currentGroupId}`)
  $('#group-name').textContent = group.name

  const form = $('#expense-form')
  form.paidBy.replaceChildren(...group.members.map((member) => new Option(member, member)))
  $('#split-between').replaceChildren(
    Object.assign(document.createElement('legend'), { textContent: 'Split between' }),
    ...group.members.map((member) => {
      const label = document.createElement('label')
      label.innerHTML = '<input type="checkbox" name="splitBetween" checked> '
      label.firstChild.value = member
      label.append(member)
      return label
    }),
  )

  $('#expenses').replaceChildren(...group.expenses.map((expense) =>
    item(`${expense.description}: ${money(expense.cents)}, paid by ${expense.paidBy}`)))

  $('#balances').replaceChildren(...Object.entries(group.balances).map(([person, cents]) =>
    item(cents >= 0 ? `${person} gets back ${money(cents)}` : `${person} owes ${money(-cents)}`)))

  $('#payments').replaceChildren(...group.payments.map(({ from, to, cents }) =>
    item(`${from} pays ${to} ${money(cents)}`)))
}

$('#group-picker').addEventListener('change', (event) => {
  currentGroupId = event.target.value
  loadGroup().catch(showError)
})

$('#group-form').addEventListener('submit', async (event) => {
  event.preventDefault()
  const form = event.target
  try {
    const group = await api('/api/groups', {
      method: 'POST',
      body: { name: form.name.value, members: form.members.value.split(',').filter((m) => m.trim()) },
    })
    currentGroupId = group.id
    form.reset()
    showError(null)
    await loadGroups()
  } catch (error) {
    showError(error)
  }
})

$('#expense-form').addEventListener('submit', async (event) => {
  event.preventDefault()
  const form = event.target
  try {
    await api(`/api/groups/${currentGroupId}/expenses`, {
      method: 'POST',
      body: {
        description: form.description.value,
        amount: form.amount.value,
        paidBy: form.paidBy.value,
        splitBetween: [...form.querySelectorAll('[name=splitBetween]:checked')].map((box) => box.value),
      },
    })
    form.description.value = ''
    form.amount.value = ''
    showError(null)
    await loadGroup()
  } catch (error) {
    showError(error)
  }
})

loadGroups().catch(showError)
