import 'server-only'
import { and, eq, gte, lte } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, payments, sales, warranties } from '@/lib/db/schema'
import { normalizeNigerianPhone } from '@/lib/sms/bulksms'

export type OdysseyPaymentRow = {
  timestamp: string
  amount: number
  currency: 'NGN'
  transactionType:
    | 'FULL_PAYMENT'
    | 'INSTALLMENT_PAYMENT'
    | 'NON_CONTRACT_PAYMENT'
    | 'DISCOUNT'
    | 'REVERSAL'
    | 'ENERGY_CREDIT'
  transactionId: string
  serialNumber: string
  meterId: string
  customerId: string
  customerAccountId: string
  customerName: string
  customerPhone: string
  customerCategory: string
  agentId: string
  latitude: string
  longitude: string
  financingId?: string
  failedBatteryCapacityCount: number
}

function asDate(value: Date | string | null | undefined) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function toUtcIso(date: Date) {
  return date.toISOString()
}

function e164Phone(raw?: string | null) {
  const normalized = normalizeNigerianPhone(raw || '')
  return normalized ? `+${normalized}` : ''
}

function odysseyCustomerCategory(category?: string | null, type?: string | null) {
  const typeValue = (type || '').toLowerCase()
  if (typeValue.includes('public')) return 'Public'
  if (
    typeValue.includes('commercial') ||
    typeValue.includes('msme') ||
    typeValue.includes('productive')
  ) {
    return 'Commercial'
  }
  if (typeValue.includes('residential')) return 'Residential'

  const categoryValue = (category || '').toLowerCase()
  if (categoryValue.includes('public')) return 'Public'
  if (
    categoryValue.includes('msme') ||
    categoryValue.includes('farmer') ||
    categoryValue.includes('commercial')
  ) {
    return 'Commercial'
  }
  return 'Residential'
}

function transactionType(paymentType: string, isPartial: boolean) {
  if (paymentType === 'full' && !isPartial) return 'FULL_PAYMENT' as const
  return 'INSTALLMENT_PAYMENT' as const
}

export function parseOdysseyWindow(fromRaw?: string | null, toRaw?: string | null) {
  const from = fromRaw ? new Date(fromRaw) : null
  const to = toRaw ? new Date(toRaw) : null
  const fromOk = from && !Number.isNaN(from.getTime())
  const toOk = to && !Number.isNaN(to.getTime())
  return {
    from: fromOk ? from : null,
    to: toOk ? to : null,
  }
}

export async function listOdysseyPayments(input: {
  from?: Date | null
  to?: Date | null
  offset?: number
  pageLimit?: number
}): Promise<{ payments: OdysseyPaymentRow[]; total: number; offset: number; pageLimit: number }> {
  const offset = Math.max(0, Math.floor(input.offset || 0))
  const pageLimit = Math.min(500, Math.max(1, Math.floor(input.pageLimit || 200)))

  const filters = [eq(payments.status, 'success')]
  if (input.from) filters.push(gte(payments.date, input.from))
  if (input.to) filters.push(lte(payments.date, input.to))

  const rows = await db
    .select({
      payment: payments,
      sale: sales,
      customer: customers,
      serialNumber: warranties.serialNumber,
    })
    .from(payments)
    .innerJoin(sales, eq(payments.saleId, sales.id))
    .innerJoin(customers, eq(payments.customerId, customers.id))
    .innerJoin(warranties, eq(warranties.saleId, sales.id))
    .where(and(...filters))
    .orderBy(payments.date, payments.id)

  const mapped: OdysseyPaymentRow[] = []
  for (const row of rows) {
    if (row.sale.status === 'cancelled') continue
    const serial = (row.serialNumber || '').trim()
    if (!serial) continue
    const amount = Math.max(0, Math.round(row.payment.amount || 0))
    if (amount <= 0) continue
    const paidAt = asDate(row.payment.date) || asDate(row.sale.date)
    if (!paidAt) continue
    if (input.from && paidAt < input.from) continue
    if (input.to && paidAt > input.to) continue

    const financingId = process.env.ODYSSEY_FINANCING_ID?.trim()
    mapped.push({
      timestamp: toUtcIso(paidAt),
      amount,
      currency: 'NGN',
      transactionType: transactionType(row.payment.paymentType, row.payment.isPartial),
      transactionId: `${row.payment.id}:${serial}`,
      serialNumber: serial,
      meterId: serial,
      customerId: row.customer.id,
      customerAccountId: row.customer.id,
      customerName: row.customer.name,
      customerPhone: e164Phone(row.customer.phone || row.customer.guardianPhone),
      customerCategory: odysseyCustomerCategory(
        row.customer.customerCategory,
        row.customer.customerType || row.customer.businessType
      ),
      agentId: row.sale.createdByUserId || 'sorapps',
      latitude:
        row.sale.latitude != null && Number.isFinite(row.sale.latitude)
          ? String(row.sale.latitude)
          : '',
      longitude:
        row.sale.longitude != null && Number.isFinite(row.sale.longitude)
          ? String(row.sale.longitude)
          : '',
      ...(financingId ? { financingId } : {}),
      failedBatteryCapacityCount: 0,
    })
  }

  return {
    payments: mapped.slice(offset, offset + pageLimit),
    total: mapped.length,
    offset,
    pageLimit,
  }
}
