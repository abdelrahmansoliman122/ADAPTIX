export type InventoryItem = {
  product: string
  sku: string
  category: string
  location: string
  onHand: number
  reserved: number
  inTransit: number
  reorderPoint: number
  daysRemaining: number
  status: 'Healthy' | 'Watch' | 'Stockout risk'
}

export const inventorySeed: InventoryItem[] = [
  { product: 'Almarai Full Cream Milk', sku: 'MLK-001', category: 'Dairy', location: 'Nasr City Store', onHand: 68, reserved: 12, inTransit: 40, reorderPoint: 120, daysRemaining: 3, status: 'Stockout risk' },
  { product: 'Almarai Full Cream Milk', sku: 'MLK-001', category: 'Dairy', location: 'Maadi Store', onHand: 420, reserved: 25, inTransit: 0, reorderPoint: 160, daysRemaining: 18, status: 'Healthy' },
  { product: 'Zamalek Dates 1kg', sku: 'DAT-011', category: 'Ramadan', location: 'Zamalek Store', onHand: 54, reserved: 18, inTransit: 30, reorderPoint: 100, daysRemaining: 2, status: 'Stockout risk' },
  { product: 'Zamalek Dates 1kg', sku: 'DAT-011', category: 'Ramadan', location: 'Heliopolis Store', onHand: 390, reserved: 30, inTransit: 0, reorderPoint: 140, daysRemaining: 21, status: 'Healthy' },
  { product: 'Crystal Cooking Oil', sku: 'OIL-022', category: 'Cooking', location: 'Giza Store', onHand: 132, reserved: 20, inTransit: 0, reorderPoint: 90, daysRemaining: 7, status: 'Watch' },
  { product: 'Abu El-Wafa Rice', sku: 'RCE-034', category: 'Pantry', location: 'New Cairo Store', onHand: 286, reserved: 38, inTransit: 60, reorderPoint: 120, daysRemaining: 12, status: 'Healthy' },
]

export const suppliers = [
  { name: 'Cairo Dairy Foods', category: 'Dairy', reliability: 96, leadTime: 2, price: 82, risk: 'Low', offer: 'EGP 82 / unit' },
  { name: 'Nile Distribution', category: 'Multi-category', reliability: 91, leadTime: 3, price: 79, risk: 'Low', offer: 'EGP 79 / unit' },
  { name: 'Delta Harvest', category: 'Pantry', reliability: 84, leadTime: 5, price: 74, risk: 'Medium', offer: 'EGP 74 / unit' },
  { name: 'Sinai Foods', category: 'Ramadan', reliability: 78, leadTime: 7, price: 68, risk: 'High', offer: 'EGP 68 / unit' },
]

export const demandData = [
  { day: 'May 20', actual: 420, forecast: 410 },
  { day: 'May 21', actual: 448, forecast: 430 },
  { day: 'May 22', actual: 460, forecast: 455 },
  { day: 'May 23', actual: 512, forecast: 492 },
  { day: 'May 24', actual: 590, forecast: 560 },
  { day: 'May 25', actual: 620, forecast: 610 },
  { day: 'May 26', actual: 680, forecast: 645 },
  { day: 'May 27', actual: null, forecast: 720 },
  { day: 'May 28', actual: null, forecast: 786 },
]

export const trendData = [
  { name: 'Week 1', demand: 61, inventory: 82 },
  { name: 'Week 2', demand: 64, inventory: 78 },
  { name: 'Week 3', demand: 68, inventory: 75 },
  { name: 'Week 4', demand: 72, inventory: 71 },
  { name: 'Week 5', demand: 78, inventory: 68 },
  { name: 'Week 6', demand: 84, inventory: 74 },
  { name: 'Week 7', demand: 92, inventory: 70 },
]
