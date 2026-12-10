import './preload-env'
import { and, eq } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'
import { db } from '../lib/db'
import {
  account,
  customers,
  invoices,
  invoiceItems,
  installments,
  inventoryMovements,
  orgSettings,
  payments,
  paymentSchedules,
  products,
  saleItems,
  sales,
  user,
  warranties,
} from '../lib/db/schema'

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? 'admin@sorapps.local'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'SorappsAdmin123!'
const ADMIN_NAME = process.env.SEED_ADMIN_NAME ?? 'Sorapps Admin'

const AGENT_EMAIL = process.env.SEED_AGENT_EMAIL ?? 'agent@sorapps.local'
const AGENT_PASSWORD = process.env.SEED_AGENT_PASSWORD ?? 'SorappsAgent123!'
const AGENT_NAME = process.env.SEED_AGENT_NAME ?? 'Katsina Field Agent'
const AGENT_PHONE = '08031234567'
const AGENT_STATE = 'Katsina'
const AGENT_LGA = 'Katsina'

const PRICE = 320000
const COST = 42000
const PHOTO = 'https://placehold.co/800x600.jpg?text=Unit+photo'

type DemoSale = {
  name: string
  gender: 'Male' | 'Female'
  category: 'Residential' | 'Commercial' | 'Public'
  type: string
  phone: string
  nin: string
  serial: string
  lat: number
  lng: number
  address: string
  pin: string
  day: string
}

const DEMO_SALES: DemoSale[] = [
  {
    name: 'Hadiza Lawal',
    gender: 'Female',
    category: 'Residential',
    type: 'Small Household',
    phone: '08035550101',
    nin: '20000000001',
    serial: '01-61-00001001',
    lat: 12.99082,
    lng: 7.60177,
    address: 'Near Central Mosque, Katsina',
    pin: '112624360001',
    day: '2026-12-01',
  },
  {
    name: 'Musa Abdullahi',
    gender: 'Male',
    category: 'Residential',
    type: 'Medium Household',
    phone: '08035550102',
    nin: '20000000002',
    serial: '01-61-00001002',
    lat: 12.99114,
    lng: 7.60211,
    address: 'Kofar Kaura, Katsina',
    pin: '112624360002',
    day: '2026-12-01',
  },
  {
    name: 'Amina Suleiman',
    gender: 'Female',
    category: 'Residential',
    type: 'Small Household',
    phone: '08035550103',
    nin: '20000000003',
    serial: '01-61-00001003',
    lat: 12.99148,
    lng: 7.60248,
    address: 'Unguwar Alkali, Katsina',
    pin: '112624360003',
    day: '2026-12-02',
  },
  {
    name: 'Ibrahim Yusuf',
    gender: 'Male',
    category: 'Commercial',
    type: 'Kiosks',
    phone: '08035550104',
    nin: '20000000004',
    serial: '01-61-00001004',
    lat: 12.99179,
    lng: 7.60282,
    address: 'Kofar Guga market stall, Katsina',
    pin: '112624360004',
    day: '2026-12-02',
  },
  {
    name: 'Fatima Bello',
    gender: 'Female',
    category: 'Residential',
    type: 'Large Household',
    phone: '08035550105',
    nin: '20000000005',
    serial: '01-61-00001005',
    lat: 12.99211,
    lng: 7.60318,
    address: 'GRA layout, Katsina',
    pin: '112624360005',
    day: '2026-12-03',
  },
  {
    name: 'Sani Mohammed',
    gender: 'Male',
    category: 'Residential',
    type: 'Small Household',
    phone: '08035550106',
    nin: '20000000006',
    serial: '01-61-00001006',
    lat: 12.99244,
    lng: 7.60351,
    address: 'Sabon Gari, Katsina',
    pin: '112624360006',
    day: '2026-12-03',
  },
  {
    name: 'Zainab Usman',
    gender: 'Female',
    category: 'Commercial',
    type: 'Barbers/Hairdressers',
    phone: '08035550107',
    nin: '20000000007',
    serial: '01-61-00001007',
    lat: 12.99278,
    lng: 7.60388,
    address: 'Salama salon, IBB Way, Katsina',
    pin: '112624360007',
    day: '2026-12-04',
  },
  {
    name: 'Primary Health Centre Dutsin-Safe',
    gender: 'Female',
    category: 'Public',
    type: 'Clinics/Primary Health Care',
    phone: '08035550108',
    nin: '20000000008',
    serial: '01-61-00001008',
    lat: 12.99312,
    lng: 7.60422,
    address: 'Dutsin-Safe PHC, Katsina',
    pin: '112624360008',
    day: '2026-12-04',
  },
  {
    name: 'Umar Faruk',
    gender: 'Male',
    category: 'Residential',
    type: 'Medium Household',
    phone: '08035550109',
    nin: '20000000009',
    serial: '01-61-00001009',
    lat: 12.99346,
    lng: 7.60458,
    address: 'Kofar Marusa, Katsina',
    pin: '112624360009',
    day: '2026-12-05',
  },
  {
    name: 'Hauwa Aliyu',
    gender: 'Female',
    category: 'Residential',
    type: 'Small Household',
    phone: '08035550110',
    nin: '20000000010',
    serial: '01-61-00001010',
    lat: 12.99381,
    lng: 7.60491,
    address: 'Natsinta, Katsina',
    pin: '112624360010',
    day: '2026-12-06',
  },
  {
    name: 'Abdulrahman Sadiq',
    gender: 'Male',
    category: 'Residential',
    type: 'Small Household',
    phone: '08035550111',
    nin: '20000000011',
    serial: '01-61-00001011',
    lat: 12.99414,
    lng: 7.60528,
    address: 'Kofar Yandaka, Katsina',
    pin: '112624360011',
    day: '2026-12-07',
  },
  {
    name: 'Maryam Kabir',
    gender: 'Female',
    category: 'Residential',
    type: 'Medium Household',
    phone: '08035550112',
    nin: '20000000012',
    serial: '01-61-00001012',
    lat: 12.99447,
    lng: 7.60563,
    address: 'Unguwar Yarima, Katsina',
    pin: '112624360012',
    day: '2026-12-08',
  },
]

async function upsertUser(input: {
  email: string
  name: string
  password: string
  role: 'admin' | 'agent'
  phone?: string
  assignedState?: string
  assignedLga?: string
}) {
  const now = new Date()
  const passwordHash = await hashPassword(input.password)
  const existing = await db.query.user.findFirst({
    where: eq(user.email, input.email),
  })

  if (existing) {
    await db
      .update(user)
      .set({
        name: input.name,
        role: input.role,
        phone: input.phone || '',
        assignedState: input.role === 'agent' ? input.assignedState || '' : '',
        assignedLga: input.role === 'agent' ? input.assignedLga || '' : '',
        emailVerified: true,
        updatedAt: now,
      })
      .where(eq(user.id, existing.id))

    const [credential] = await db
      .select()
      .from(account)
      .where(and(eq(account.userId, existing.id), eq(account.providerId, 'credential')))
      .limit(1)

    if (credential) {
      await db
        .update(account)
        .set({ password: passwordHash, updatedAt: now })
        .where(eq(account.id, credential.id))
    } else {
      await db.insert(account).values({
        id: crypto.randomUUID(),
        accountId: existing.id,
        providerId: 'credential',
        userId: existing.id,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      })
    }
    return existing.id
  }

  const userId = crypto.randomUUID()
  await db.insert(user).values({
    id: userId,
    name: input.name,
    email: input.email,
    emailVerified: true,
    role: input.role,
    phone: input.phone || '',
    assignedState: input.role === 'agent' ? input.assignedState || '' : '',
    assignedLga: input.role === 'agent' ? input.assignedLga || '' : '',
    createdAt: now,
    updatedAt: now,
  })
  await db.insert(account).values({
    id: crypto.randomUUID(),
    accountId: userId,
    providerId: 'credential',
    userId,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  })
  return userId
}

function parseDay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 10, 15, 0))
}

async function seedProduct() {
  const [existing] = await db.select().from(products).limit(1)
  if (existing) {
    await db
      .update(products)
      .set({ price: PRICE, updatedAt: new Date() })
      .where(eq(products.id, existing.id))
    return existing.id
  }

  await db.insert(products).values({
    id: 'PROD00001',
    sku: 'BBJ-100W',
    name: 'Beebee Jump 100w',
    category: 'Solar Home System',
    brand: 'BeeBeeJump',
    description: 'Approved DARES SAS SHS — 100 Wp',
    modelNumber: 'Beebee Jump 100w',
    pvCapacityWp: 100,
    price: PRICE,
    cost: COST,
    stock: 500,
    unit: 'pcs',
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  return 'PROD00001'
}

async function seedSales(agentId: string, productId: string) {
  const existingIds = await db.select({ id: sales.id }).from(sales)
  const existingSet = new Set(existingIds.map((row) => row.id))
  const complete =
    existingSet.size >= DEMO_SALES.length &&
    DEMO_SALES.every((_, i) => existingSet.has(`SALE${String(i + 1).padStart(6, '0')}`))

  if (complete) {
    await db
      .update(products)
      .set({ stock: 500 - DEMO_SALES.length, updatedAt: new Date() })
      .where(eq(products.id, productId))
    console.log('Demo sales already exist — skipped')
    return
  }

  let created = 0

  for (let i = 0; i < DEMO_SALES.length; i += 1) {
    const row = DEMO_SALES[i]
    const n = String(i + 1).padStart(6, '0')
    const saleId = `SALE${n}`
    const customerId = `CUST${String(i + 1).padStart(4, '0')}`
    const invoiceId = `INV${n}`
    const scheduleId = `SCH${n}`
    const paymentId = `PAY${n}`
    const warrantyId = `WTY${String(i + 1).padStart(5, '0')}`
    const date = parseDay(row.day)
    const expiry = new Date(date)
    expiry.setMonth(expiry.getMonth() + 24)
    const label = n
    const instId = `INST${label}-W01`
    const existed = await db.select({ id: sales.id }).from(sales).where(eq(sales.id, saleId)).limit(1)
    if (!existed.length) created += 1

    await db.insert(customers).values({
      id: customerId,
      name: row.name,
      email: '',
      phone: row.phone,
      nin: row.nin,
      bvn: '',
      address: row.address,
      addressHouseNumber: '',
      addressBuildingFeatures: 'Painted bungalow with zinc roof',
      addressStreet: row.address,
      addressLandmark: row.address,
      city: 'Katsina',
      state: AGENT_STATE,
      lga: AGENT_LGA,
      latitude: row.lat,
      longitude: row.lng,
      gpsCapturedAt: date,
      gpsLocked: true,
      gpsOutOfArea: false,
      photoUrl: PHOTO,
      businessType: row.type,
      gender: row.gender,
      customerCategory: row.category,
      customerType: row.type,
      alternatePhone: i % 3 === 0 ? '08035550999' : '',
      creditLimit: 0,
      totalPurchases: PRICE,
      outstandingBalance: 0,
      createdAt: date,
    }).onConflictDoNothing()

    await db.insert(sales).values({
      id: saleId,
      customerId,
      date,
      status: 'paid',
      paymentType: 'full',
      paymentMethod: 'cash',
      totalAmount: PRICE,
      amountPaid: PRICE,
      notes: `Full payment — ${row.type}`,
      daresTypeOfPayment: 'Outright',
      daresPaymentPlan: 'Full Payment',
      retailCostNgn: PRICE,
      costToEndUserNgn: PRICE,
      downpaymentAmountNgn: PRICE,
      latitude: row.lat,
      longitude: row.lng,
      gpsCapturedAt: date,
      gpsLocked: true,
      gpsOutOfArea: false,
      sitePhotoUrl: PHOTO,
      unlockPin: row.pin,
      createdByUserId: agentId,
      createdAt: date,
    }).onConflictDoNothing()

    await db.insert(saleItems).values({
      id: `${saleId}-L1`,
      saleId,
      productId,
      quantity: 1,
      unitPrice: PRICE,
      total: PRICE,
    }).onConflictDoNothing()

    await db.insert(invoices).values({
      id: invoiceId,
      invoiceNumber: `INV-2026-${label}`,
      saleId,
      customerId,
      issueDate: date,
      dueDate: date,
      status: 'paid',
      totalAmount: PRICE,
      paidAmount: PRICE,
    }).onConflictDoNothing()

    await db.insert(invoiceItems).values({
      id: `${invoiceId}-L1`,
      invoiceId,
      productId,
      description: 'Beebee Jump 100w',
      quantity: 1,
      unitPrice: PRICE,
      total: PRICE,
    }).onConflictDoNothing()

    await db.insert(paymentSchedules).values({
      id: scheduleId,
      saleId,
      invoiceId,
      customerId,
      paymentType: 'full',
      totalAmount: PRICE,
      paidAmount: PRICE,
      nextDueDate: null,
    }).onConflictDoNothing()

    await db.insert(installments).values({
      id: instId,
      scheduleId,
      weekNumber: 1,
      amount: PRICE,
      paidAmount: PRICE,
      dueDate: date,
      paidDate: date,
      status: 'paid',
      reminder: false,
    }).onConflictDoNothing()

    await db.insert(payments).values({
      id: paymentId,
      invoiceId,
      saleId,
      customerId,
      scheduleId,
      installmentId: instId,
      amount: PRICE,
      date,
      method: 'cash',
      reference: paymentId,
      status: 'success',
      paymentType: 'full',
      weekNumber: 1,
      isPartial: false,
      expectedAmount: PRICE,
      notes: 'Recorded at sale creation',
      createdByUserId: agentId,
      createdAt: date,
    }).onConflictDoNothing()

    await db.insert(warranties).values({
      id: warrantyId,
      saleId,
      productId,
      customerId,
      serialNumber: row.serial,
      warrantyPeriodMonths: 24,
      startDate: date,
      expiryDate: expiry,
      status: 'active',
    }).onConflictDoNothing()

    await db.insert(inventoryMovements).values({
      id: `INV_MOV${label}`,
      productId,
      type: 'out',
      quantity: 1,
      reference: saleId,
      date,
      notes: `Sold via ${saleId}`,
    }).onConflictDoNothing()
  }

  await db
    .update(products)
    .set({ stock: 500 - DEMO_SALES.length, updatedAt: new Date() })
    .where(eq(products.id, productId))

  console.log(created ? `Created ${created} missing demo sales` : 'Demo sales already exist — filled any missing rows')
}

async function syncDemoPrices(productId: string) {
  const now = new Date()
  await db.update(products).set({ price: PRICE, updatedAt: now }).where(eq(products.id, productId))
  await db.update(sales).set({
    totalAmount: PRICE,
    amountPaid: PRICE,
    retailCostNgn: PRICE,
    costToEndUserNgn: PRICE,
    downpaymentAmountNgn: PRICE,
  })
  await db.update(saleItems).set({ unitPrice: PRICE, total: PRICE })
  await db.update(invoices).set({ totalAmount: PRICE, paidAmount: PRICE })
  await db.update(invoiceItems).set({ unitPrice: PRICE, total: PRICE })
  await db.update(paymentSchedules).set({ totalAmount: PRICE, paidAmount: PRICE })
  await db.update(installments).set({ amount: PRICE, paidAmount: PRICE })
  await db.update(payments).set({ amount: PRICE, expectedAmount: PRICE })
  await db.update(customers).set({ totalPurchases: PRICE, outstandingBalance: 0 })
  console.log(`Updated demo prices to ₦${PRICE.toLocaleString('en-NG')} full payment`)
}

async function seed() {
  const adminId = await upsertUser({
    email: ADMIN_EMAIL,
    name: ADMIN_NAME,
    password: ADMIN_PASSWORD,
    role: 'admin',
  })
  const agentId = await upsertUser({
    email: AGENT_EMAIL,
    name: AGENT_NAME,
    password: AGENT_PASSWORD,
    role: 'agent',
    phone: AGENT_PHONE,
    assignedState: AGENT_STATE,
    assignedLga: AGENT_LGA,
  })

  const [settings] = await db.select().from(orgSettings).where(eq(orgSettings.id, 'default')).limit(1)
  if (!settings) {
    await db.insert(orgSettings).values({
      id: 'default',
      kycUploadsRequired: false,
      updatedAt: new Date(),
      updatedByUserId: adminId,
    })
  }

  const productId = await seedProduct()
  await seedSales(agentId, productId)
  await syncDemoPrices(productId)

  console.log('Demo database is ready')
  console.log('')
  console.log('Admin')
  console.log(`  email:    ${ADMIN_EMAIL}`)
  console.log(`  password: ${ADMIN_PASSWORD}`)
  console.log('')
  console.log('Agent (Katsina / Katsina LGA)')
  console.log(`  email:    ${AGENT_EMAIL}`)
  console.log(`  password: ${AGENT_PASSWORD}`)
  console.log('')
  console.log(`Seeded ${DEMO_SALES.length} claim-ready SHS sales (outright, unique GPS + serials).`)
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
