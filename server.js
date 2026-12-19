import express from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

const dataFile = path.join(process.cwd(), 'data', 'adaptix.json')
fs.mkdirSync(path.dirname(dataFile), { recursive: true })

const seed = {
  company: { name: 'Cairo Foods Retail', industry: 'Grocery Retail', country: 'Egypt', currency: 'EGP', stores: 20, warehouses: 4, suppliers: 18, demo: true },
  inventory: [
    { sku: 'MLK-001', product: 'Almarai Full Cream Milk', location: 'Nasr City Store', onHand: 68, reserved: 12, reorderPoint: 120, status: 'Stockout risk' },
    { sku: 'MLK-001', product: 'Almarai Full Cream Milk', location: 'Maadi Store', onHand: 420, reserved: 25, reorderPoint: 160, status: 'Healthy' },
    { sku: 'DAT-011', product: 'Zamalek Dates 1kg', location: 'Zamalek Store', onHand: 54, reserved: 18, reorderPoint: 100, status: 'Stockout risk' }
  ],
  orders: [],
  approvals: [],
  audit: [{ timestamp: new Date().toISOString(), user: 'System', action: 'Seed demo data', entity: 'Company', outcome: 'Success' }]
}

function readData() {
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, JSON.stringify(seed, null, 2))
  return JSON.parse(fs.readFileSync(dataFile, 'utf8'))
}
function writeData(data) { fs.writeFileSync(dataFile, JSON.stringify(data, null, 2)) }
function audit(action, entity, outcome, user = 'Ahmed Mostafa') {
  const data = readData()
  data.audit.unshift({ timestamp: new Date().toISOString(), user, action, entity, outcome })
  writeData(data)
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', mode: 'local-demo' }))
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  if (!email || typeof password !== 'string' || password.length < 6) return res.status(400).json({ error: 'Valid email and password are required' })
  audit('Login', 'Session', 'Success')
  res.json({ token: 'demo-session-token', user: { name: 'Ahmed Mostafa', role: 'Supply Chain Manager', email } })
})
app.post('/api/auth/reset', (req, res) => {
  if (!req.body.email) return res.status(400).json({ error: 'Email is required' })
  res.json({ message: 'If the account exists, a reset link has been sent.' })
})
app.get('/api/company', (_req, res) => res.json(readData().company))
app.put('/api/company', (req, res) => {
  const data = readData()
  data.company = { ...data.company, ...req.body }
  writeData(data); audit('Update company profile', 'Company', 'Success')
  res.json(data.company)
})
app.get('/api/inventory', (_req, res) => res.json(readData().inventory))
app.post('/api/inventory/refresh', (_req, res) => {
  audit('Run inventory agent', 'Inventory', 'Success')
  res.json({ runId: Date.now(), recommendations: 12, criticalRisks: 2 })
})
app.get('/api/orders', (_req, res) => res.json(readData().orders))
app.post('/api/orders', (req, res) => {
  const data = readData()
  if (!req.body.supplier || !req.body.items || !req.body.total) return res.status(400).json({ error: 'Supplier, items and total are required' })
  const order = { id: `PO-${1052 + data.orders.length}`, status: 'Draft', createdAt: new Date().toISOString(), ...req.body }
  data.orders.unshift(order); writeData(data); audit('Create purchase order', order.id, 'Draft')
  res.status(201).json(order)
})
app.post('/api/orders/:id/status', (req, res) => {
  const data = readData()
  const order = data.orders.find(item => item.id === req.params.id)
  if (!order) return res.status(404).json({ error: 'Purchase order not found' })
  if (!['Draft','Pending Approval','Approved','Sent','Partially Received','Completed','Cancelled'].includes(req.body.status)) return res.status(400).json({ error: 'Invalid status' })
  const previous = order.status
  order.status = req.body.status
  writeData(data); audit('Change purchase order status', order.id, `${previous} -> ${order.status}`)
  res.json(order)
})
app.get('/api/approvals', (_req, res) => res.json(readData().approvals))
app.post('/api/approvals/:id/decision', (req, res) => {
  const data = readData()
  const item = data.approvals.find(value => String(value.id) === req.params.id)
  if (!item) return res.status(404).json({ error: 'Approval not found' })
  if (!['Approved','Rejected','Deferred'].includes(req.body.status)) return res.status(400).json({ error: 'Invalid approval decision' })
  item.status = req.body.status
  writeData(data); audit(`${req.body.status} approval`, `Approval ${item.id}`, 'Success')
  res.json(item)
})
app.post('/api/simulations', (req, res) => {
  const demand = Number(req.body.demandIncrease || 0)
  const lead = Number(req.body.leadTimeDays || 0)
  const transport = Number(req.body.transportCostIncrease || 0)
  const baselineCost = 486400
  const totalCost = baselineCost + demand * 1850 + lead * 3200 + transport * 1800
  const fillRate = Math.max(82, 98 - demand * 0.08 - lead * 0.25 - transport * 0.05)
  audit('Run what-if simulation', 'Scenario', 'Success')
  res.json({ baselineCost, totalCost, fillRate: +fillRate.toFixed(1), stockoutRate: +(100 - fillRate).toFixed(1), inventoryValue: 14820000 })
})
app.get('/api/audit', (_req, res) => res.json(readData().audit))

const port = process.env.PORT || 3001
app.listen(port, () => console.log(`ADAPTIX API listening on http://localhost:${port}`))
