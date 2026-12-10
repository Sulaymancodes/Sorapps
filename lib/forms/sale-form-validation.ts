import { NIGERIAN_STATES } from '@/lib/constants/options'
import {
  intervalDaysForPaymentPlan,
  normalizeDaresTypeOfPayment,
} from '@/lib/constants/dares'

export type SaleSubmitIssue = {
  field: string
  label: string
  message: string
}

export const SALE_FIELD_LABELS: Record<string, string> = {
  'new_customer.name': 'Customer name',
  'new_customer.gender': 'Gender',
  'new_customer.customer_category': 'Customer category',
  'new_customer.customer_type': 'Customer type',
  'new_customer.phone': 'Phone number',
  'new_customer.nin': 'NIN',
  'new_customer.alternate_phone': 'Alternate phone',
  'new_customer.city': 'City',
  'new_customer.state': 'Location (State)',
  'new_customer.lga': 'Location (LGA)',
  'new_customer.address_building_features': 'Distinct building features',
  'new_customer.address_street': 'Street name',
  'new_customer.address_landmark': 'Nearest landmark',
  'new_customer.guardian_name': 'Parent / guardian name',
  'new_customer.guardian_phone': 'Parent / guardian phone',
  'new_customer.guardian_relationship': 'Guardian relationship',
  dares_type_of_payment: 'Type of payment',
  dares_payment_plan: 'Payment plan',
  payment_date: 'Payment date',
  retail_cost_ngn: 'Retail cost of system',
  cost_to_end_user_ngn: 'Cost to end user',
  downpayment_amount_ngn: 'Downpayment amount',
  installment_amount_ngn: 'Installment amount',
  installment_interval_days: 'Collection interval',
  items: 'Products',
  site_gps: 'Unit photo & GPS',
  site_photo: 'Unit photo',
  gps_mismatch: 'GPS vs registered state',
  location_mismatch: 'City / address vs state',
  soft_duplicate: 'Possible duplicate',
  form: 'Save',
}

export const SALE_ISSUE_ANCHORS: Record<string, string> = {
  site_gps: 'site_gps',
  site_photo: 'site_gps',
  gps_mismatch: 'site_gps',
  location_mismatch: 'new_customer.city',
  items: 'sale-products',
  soft_duplicate: 'sale-soft-duplicates',
}

const NIN_DIGITS = 11

function digitsOnly(value: string) {
  return (value || '').replace(/\D/g, '')
}

function isCompletePhone(value: string) {
  const digits = digitsOnly(value)
  if (digits.startsWith('234') && digits.length === 13) return true
  if (digits.startsWith('0') && digits.length === 11) return true
  if (digits.length === 10 && /^[789]/.test(digits)) return true
  return false
}

/** If city or street names a different Nigerian state than the one registered. */
export function mentionedOtherState(
  city: string,
  street: string,
  registeredState: string
): string | null {
  const registered = registeredState.trim().toLowerCase()
  if (!registered) return null
  const haystack = `${city} ${street}`.trim()
  if (!haystack) return null
  for (const state of NIGERIAN_STATES) {
    if (state.toLowerCase() === registered) continue
    const pattern = new RegExp(`(^|[^a-z])${state.replace(/\s+/g, '\\s+')}([^a-z]|$)`, 'i')
    if (pattern.test(haystack)) return state
  }
  return null
}

export type SaleValidationInput = {
  inStockCount: number
  siteGpsLocked: boolean
  sitePhotoOk: boolean
  gpsOutOfArea: boolean
  gpsOutOfAreaReason: string | null
  gpsMismatchAcknowledged: boolean
  locationMismatchAcknowledged: boolean
  hardPhoneDuplicateName?: string | null
  hardNinDuplicateName?: string | null
  customer: {
    name: string
    is_minor: boolean
    guardian_name: string
    guardian_phone: string
    guardian_relationship: string
    phone: string
    nin: string
    gender: string
    customer_category: string
    customer_type: string
    city: string
    state: string
    lga: string
    address_building_features: string
    address_street: string
    address_landmark: string
    alternate_phone: string
  }
  payment: {
    dares_type_of_payment: string
    dares_payment_plan: string
    payment_date: string
    retail_cost_ngn: number
    cost_to_end_user_ngn: number
    downpayment_amount_ngn: number
    installment_amount_ngn: number
    installment_interval_days: number
  }
  items: { product_id: string; quantity: number; serial_number: string }[]
  stockByProduct: { id: string; name: string; stock: number; unit: string }[]
  alreadyOnSaleQty: Record<string, number>
}

export function collectSaleSubmitIssues(input: SaleValidationInput): SaleSubmitIssue[] {
  const issues: SaleSubmitIssue[] = []
  const add = (field: string, message: string) => {
    issues.push({
      field,
      label: SALE_FIELD_LABELS[field] || field,
      message,
    })
  }

  if (input.inStockCount === 0) {
    add('items', 'Add products with stock before creating a sale')
  }

  if (!input.siteGpsLocked) {
    add('site_gps', 'Take the unit photo to capture and lock GPS')
  }
  if (!input.sitePhotoOk) {
    add('site_photo', 'Attach a unit photo before saving')
  }
  if (input.siteGpsLocked && input.gpsOutOfArea && !input.gpsMismatchAcknowledged) {
    add(
      'gps_mismatch',
      input.gpsOutOfAreaReason ||
        'GPS is outside the registered state. Unlock State & LGA to match the photo, or retake the photo on site.'
    )
  }

  const nc = input.customer
  if (!nc.name.trim() || nc.name.trim().length < 2) {
    add('new_customer.name', 'Enter the customer name')
  }
  if (nc.is_minor) {
    if (!nc.guardian_name.trim()) add('new_customer.guardian_name', 'Enter parent/guardian name')
    if (!isCompletePhone(nc.guardian_phone)) {
      add('new_customer.guardian_phone', 'Enter a complete guardian phone number')
    }
    if (!nc.guardian_relationship.trim()) {
      add('new_customer.guardian_relationship', 'Select relationship')
    }
    if (nc.phone.trim() && !isCompletePhone(nc.phone)) {
      add('new_customer.phone', 'Clear beneficiary phone or enter a complete number')
    }
  } else if (!isCompletePhone(nc.phone)) {
    add(
      'new_customer.phone',
      'Enter a complete Nigerian phone number (11 digits starting with 0)'
    )
  }
  if (digitsOnly(nc.nin).length !== NIN_DIGITS) {
    add('new_customer.nin', `NIN must be exactly ${NIN_DIGITS} digits`)
  }
  if (input.hardPhoneDuplicateName) {
    add(
      'new_customer.phone',
      `Duplicate phone — already used by ${input.hardPhoneDuplicateName}`
    )
  }
  if (input.hardNinDuplicateName) {
    add('new_customer.nin', `Duplicate NIN — already used by ${input.hardNinDuplicateName}`)
  }
  if (!nc.gender.trim()) add('new_customer.gender', 'Select gender')
  if (!nc.customer_category.trim()) add('new_customer.customer_category', 'Select customer category')
  if (!nc.customer_type.trim()) add('new_customer.customer_type', 'Select customer type')
  if (!nc.city.trim()) add('new_customer.city', 'Enter a city')
  if (!nc.state.trim()) add('new_customer.state', 'Select a state')
  if (!nc.lga.trim()) add('new_customer.lga', 'Select a local government')
  if (!nc.address_building_features.trim()) {
    add('new_customer.address_building_features', 'Enter distinct building features')
  }
  if (!nc.address_street.trim()) {
    add('new_customer.address_street', 'Enter street name or identifying features')
  }
  if (!nc.address_landmark.trim()) add('new_customer.address_landmark', 'Enter the nearest landmark')
  if (nc.alternate_phone.trim() && !isCompletePhone(nc.alternate_phone)) {
    add(
      'new_customer.alternate_phone',
      'Clear alternate phone or enter a complete 11-digit number'
    )
  }

  const otherState = mentionedOtherState(nc.city, nc.address_street, nc.state)
  if (otherState && !input.locationMismatchAcknowledged) {
    add(
      'location_mismatch',
      `Address mentions ${otherState}, but this sale is registered for ${nc.state}. Unlock State & LGA if the install is not in ${nc.state}.`
    )
  }

  const pay = input.payment
  if (!normalizeDaresTypeOfPayment(pay.dares_type_of_payment, 'full')) {
    add('dares_type_of_payment', 'Select type of payment')
  }
  if (!pay.dares_payment_plan.trim()) add('dares_payment_plan', 'Select payment plan')
  if (!pay.payment_date.trim()) add('payment_date', 'Enter the payment date')
  if (!(Number(pay.cost_to_end_user_ngn) > 0)) add('cost_to_end_user_ngn', 'Enter cost to end user')
  if (!(Number(pay.retail_cost_ngn) > 0)) add('retail_cost_ngn', 'Enter retail cost of system')

  const isPaygo = normalizeDaresTypeOfPayment(pay.dares_type_of_payment, 'full') === 'Installment'
  if (isPaygo) {
    if (pay.dares_payment_plan === 'Full Payment' || !pay.dares_payment_plan.trim()) {
      add(
        'dares_payment_plan',
        'Select Daily, Weekly, Bi-weekly, Monthly, or Custom Installment'
      )
    }
    const cost = Number(pay.cost_to_end_user_ngn) || 0
    const down = Number(pay.downpayment_amount_ngn) || 0
    const inst = Number(pay.installment_amount_ngn) || 0
    if (cost > 0 && down >= cost) {
      add('downpayment_amount_ngn', 'PAYGO downpayment must be less than cost to end user')
    }
    if (inst <= 0) {
      add('installment_amount_ngn', 'Enter the amount the customer will pay each period')
    } else if (cost > down && inst > cost - down) {
      add('installment_amount_ngn', 'Installment cannot be more than the remaining balance')
    }
    if (
      pay.dares_payment_plan === 'Custom Installment' &&
      !intervalDaysForPaymentPlan(pay.dares_payment_plan)
    ) {
      const interval = Number(pay.installment_interval_days) || 0
      if (interval < 1 || interval > 365) {
        add('installment_interval_days', 'Custom PAYGO interval must be 1–365 days')
      }
    }
  }

  const lined = input.items.filter((item) => item.product_id)
  if (lined.length === 0) {
    add('items', 'Add at least one product line')
  }

  const qtyByProduct = new Map<string, number>()
  for (const item of lined) {
    const qty = Number(item.quantity) || 1
    qtyByProduct.set(item.product_id, (qtyByProduct.get(item.product_id) || 0) + qty)
  }
  for (const [productId, qty] of qtyByProduct) {
    const product = input.stockByProduct.find((p) => p.id === productId)
    const already = input.alreadyOnSaleQty[productId] || 0
    if (product && product.stock + already < qty) {
      add(
        'items',
        `Not enough stock for ${product.name}. Available: ${product.stock + already} ${product.unit}`
      )
    }
  }
  for (const item of lined) {
    const serial = (item.serial_number || '').trim()
    if (!serial) {
      add('items', 'Enter a product serial number for each line')
      break
    }
    const qty = Number(item.quantity) || 1
    const serials = serial
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (qty > 1 && serials.length !== qty) {
      add('items', `For qty ${qty}, enter ${qty} serial numbers separated by commas`)
    }
  }

  return issues
}

export function isRhfSaleField(field: string) {
  return ![
    'site_gps',
    'site_photo',
    'gps_mismatch',
    'location_mismatch',
    'soft_duplicate',
    'form',
  ].includes(field)
}
