export const API_BASE_URL        = 'http://localhost:3000/api'
export const TOKEN_KEY           = 'vt_access_token'
export const REFRESH_TOKEN_KEY   = 'vt_refresh_token'
export const USER_KEY            = 'vt_user'

export const ROLES = {
  ADMIN:    'ADMIN',
  CUSTOMER: 'CUSTOMER',
}

export const BOOKING_STATUS = {
  PENDING:   'PENDING',
  DEPOSITED: 'DEPOSITED',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
}

export const PAYMENT_STATUS = {
  UNPAID:     'UNPAID',
  DEPOSITED:  'DEPOSITED',
  FULLY_PAID: 'FULLY_PAID',
  REFUNDED:   'REFUNDED',
}

export const PAYMENT_METHOD = {
  CASH:          'CASH',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CREDIT_CARD:   'CREDIT_CARD',
  E_WALLET:      'E_WALLET',
}

export const GENDER = {
  MALE:   'MALE',
  FEMALE: 'FEMALE',
  OTHER:  'OTHER',
}

export const NOTIF_TYPE = {
  BOOKING_CONFIRMED: 'BOOKING_CONFIRMED',
  TOUR_REMINDER:     'TOUR_REMINDER',
  PAYMENT_DUE:       'PAYMENT_DUE',
  CANCELLATION:      'CANCELLATION',
  PROMOTION:         'PROMOTION',
}

export const TOUR_TYPES = [
  'Du lịch trong nước',
  'Du lịch nước ngoài',
  'Tour biển đảo',
  'Tour văn hóa lịch sử',
  'Tour nghỉ dưỡng',
]

export const PAGE_SIZE = 9