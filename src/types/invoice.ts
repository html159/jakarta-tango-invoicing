export interface InvoiceItem {
  ticketType: 'SINGLE_DAY' | 'THREE_DAY'
  quantity: number
  unitPrice: number
}

export interface CreateInvoiceRequest {
  customerName: string
  customerPhone?: string
  customerEmail?: string
  customerCountry?: string
  currency: 'USD' | 'IDR'
  items: InvoiceItem[]
  remarks?: string
  paymentInfo?: string
}

export interface UpdateInvoiceRequest extends CreateInvoiceRequest {
  isPaid: boolean
}
