/**
 * DARES / Odyssey claim dropdowns (PMU-aligned).
 * Customer category/type match the Odyssey Connections template.
 */

export const DARES_GENDERS = ['Male', 'Female'] as const

/** Odyssey Connections: Residential | Commercial | Public */
export const DARES_CUSTOMER_CATEGORIES = ['Residential', 'Commercial', 'Public'] as const

export const DARES_CUSTOMER_TYPES_BY_CATEGORY = {
  Residential: ['Small Household', 'Medium Household', 'Large Household'],
  Commercial: [
    'Kiosks',
    'Retailers',
    'Food Vendors',
    'Local Tailors',
    'Barbers/Hairdressers',
    'Chemist/Pharmacy',
  ],
  Public: [
    'Religious Centers',
    'Clinics/Primary Health Care',
    'Community Buildings',
    'School/Learning Centers',
  ],
} as const

export const DARES_CUSTOMER_TYPES = [
  ...DARES_CUSTOMER_TYPES_BY_CATEGORY.Residential,
  ...DARES_CUSTOMER_TYPES_BY_CATEGORY.Commercial,
  ...DARES_CUSTOMER_TYPES_BY_CATEGORY.Public,
] as const

/** Odyssey / PMU Type of Payment dropdown */
export const DARES_TYPES_OF_PAYMENT = ['Outright', 'Installment'] as const

export const DARES_PAYMENT_PLANS = [
  'Full Payment',
  'Daily',
  'Weekly',
  'Bi-weekly',
  'Monthly',
  'Custom Installment',
] as const

export const CUSTOM_PAYGO_INTERVALS = [
  { days: 3, label: 'Every 3 days' },
  { days: 5, label: 'Every 5 days' },
  { days: 10, label: 'Every 10 days' },
  { days: 15, label: 'Every 15 days' },
  { days: 21, label: 'Every 21 days' },
  { days: 45, label: 'Every 45 days' },
  { days: 60, label: 'Every 60 days' },
] as const

export const PAYGO_PAYMENT_COUNTS = [6, 8, 10, 12, 18, 24] as const

export type DaresGender = (typeof DARES_GENDERS)[number]
export type DaresCustomerCategory = (typeof DARES_CUSTOMER_CATEGORIES)[number]
export type DaresCustomerType = (typeof DARES_CUSTOMER_TYPES)[number]
export type DaresTypeOfPayment = (typeof DARES_TYPES_OF_PAYMENT)[number]
export type DaresPaymentPlan = (typeof DARES_PAYMENT_PLANS)[number]

export function normalizeDaresTypeOfPayment(
  value?: string | null,
  paymentType?: string | null
): DaresTypeOfPayment {
  const raw = (value || '').trim()
  if (raw === 'Outright' || raw === 'Installment') return raw
  if (raw === 'PAYGO' || paymentType === 'installment') return 'Installment'
  return 'Outright'
}

/** Days between PAYGO collections for a DARES payment plan. */
export function intervalDaysForPaymentPlan(plan?: string | null): number | null {
  switch ((plan || '').trim()) {
    case 'Daily':
      return 1
    case 'Weekly':
      return 7
    case 'Bi-weekly':
      return 14
    case 'Monthly':
      return 30
    default:
      return null
  }
}

export function typesForCategory(category: string): readonly string[] {
  if (category === 'Residential' || category === 'Commercial' || category === 'Public') {
    return DARES_CUSTOMER_TYPES_BY_CATEGORY[category]
  }
  return DARES_CUSTOMER_TYPES
}

export function mapToOdysseyCategory(
  category?: string | null,
  type?: string | null
): DaresCustomerCategory {
  const typeValue = (type || '').toLowerCase()
  if (
    typeValue.includes('public') ||
    typeValue.includes('clinic') ||
    typeValue.includes('school') ||
    typeValue.includes('religious') ||
    typeValue.includes('community')
  ) {
    return 'Public'
  }
  if (
    typeValue.includes('kiosk') ||
    typeValue.includes('retail') ||
    typeValue.includes('vendor') ||
    typeValue.includes('tailor') ||
    typeValue.includes('barber') ||
    typeValue.includes('chemist') ||
    typeValue.includes('commercial') ||
    typeValue.includes('msme')
  ) {
    return 'Commercial'
  }

  const categoryValue = (category || '').toLowerCase()
  if (categoryValue === 'residential' || categoryValue === 'household') return 'Residential'
  if (categoryValue.includes('public')) return 'Public'
  if (
    categoryValue.includes('msme') ||
    categoryValue.includes('farmer') ||
    categoryValue.includes('commercial') ||
    categoryValue === 'other'
  ) {
    return 'Commercial'
  }
  return 'Residential'
}

/** Build Odyssey-style Location (Address) from structured parts. */
export function composeDaresAddress(parts: {
  house_number?: string
  building_features?: string
  street?: string
  landmark?: string
  fallback?: string
}): string {
  const house = (parts.house_number || '').trim()
  const building = (parts.building_features || '').trim()
  const street = (parts.street || '').trim()
  const landmark = (parts.landmark || '').trim()
  const chunks = [
    house ? `House No: ${house}` : '',
    building ? `Building: ${building}` : '',
    street ? `Street: ${street}` : '',
    landmark ? `Landmark: ${landmark}` : '',
  ].filter(Boolean)
  if (chunks.length) return chunks.join(' | ')
  return (parts.fallback || '').trim()
}
