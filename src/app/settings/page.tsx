'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Edit, 
  Trash2, 
  DollarSign,
  CreditCard 
} from 'lucide-react'
import Link from 'next/link'

const paymentInfoSchema = z.object({
  paymentInfo: z.string().min(1, 'Payment information is required'),
})

const pricingSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  ticketType: z.enum(['SINGLE_DAY', 'THREE_DAY']),
  priceUSD: z.number().min(0, 'USD price must be positive'),
  priceIDR: z.number().min(0, 'IDR price must be positive'),
})

type PaymentInfoForm = z.infer<typeof paymentInfoSchema>
type PricingForm = z.infer<typeof pricingSchema>

interface PricingOption {
  id: string
  name: string
  description?: string
  ticketType: 'SINGLE_DAY' | 'THREE_DAY'
  priceUSD: number
  priceIDR: number
  isActive: boolean
}

export default function SettingsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [pricingOptions, setPricingOptions] = useState<PricingOption[]>([])
  const [editingPricing, setEditingPricing] = useState<string | null>(null)
  const [showNewPricing, setShowNewPricing] = useState(false)
  const [loading, setLoading] = useState(false)

  const paymentForm = useForm<PaymentInfoForm>({
    resolver: zodResolver(paymentInfoSchema),
  })

  const pricingForm = useForm<PricingForm>({
    resolver: zodResolver(pricingSchema),
  })

  const fetchPaymentInfo = async () => {
    try {
      const response = await fetch('/api/settings/payment_info')
      if (response.ok) {
        const data = await response.json()
        paymentForm.setValue('paymentInfo', data.value)
      }
    } catch (error) {
      console.error('Error fetching payment info:', error)
    }
  }

  const fetchPricingOptions = async () => {
    try {
      const response = await fetch('/api/settings/pricing')
      if (response.ok) {
        const data = await response.json()
        setPricingOptions(data)
      }
    } catch (error) {
      console.error('Error fetching pricing options:', error)
    }
  }

  useEffect(() => {
    fetchPaymentInfo()
    fetchPricingOptions()
  }, [])

  // Redirect if not admin
  if (session?.user?.role !== 'ADMIN') {
    router.push('/dashboard')
    return null
  }

  const onSubmitPaymentInfo = async (data: PaymentInfoForm) => {
    setLoading(true)
    try {
      const response = await fetch('/api/settings/payment_info', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        alert('Payment information updated successfully!')
      } else {
        alert('Failed to update payment information')
      }
    } catch (error) {
      console.error('Error updating payment info:', error)
      alert('Failed to update payment information')
    } finally {
      setLoading(false)
    }
  }

  const onSubmitPricing = async (data: PricingForm) => {
    setLoading(true)
    try {
      const url = editingPricing 
        ? `/api/settings/pricing/${editingPricing}`
        : '/api/settings/pricing'
      
      const method = editingPricing ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        alert(editingPricing ? 'Pricing updated successfully!' : 'Pricing created successfully!')
        setEditingPricing(null)
        setShowNewPricing(false)
        pricingForm.reset()
        fetchPricingOptions()
      } else {
        alert('Failed to save pricing')
      }
    } catch (error) {
      console.error('Error saving pricing:', error)
      alert('Failed to save pricing')
    } finally {
      setLoading(false)
    }
  }

  const deletePricing = async (id: string) => {
    if (!confirm('Are you sure you want to delete this pricing option?')) {
      return
    }

    try {
      const response = await fetch(`/api/settings/pricing/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Pricing deleted successfully!')
        fetchPricingOptions()
      } else {
        alert('Failed to delete pricing')
      }
    } catch (error) {
      console.error('Error deleting pricing:', error)
      alert('Failed to delete pricing')
    }
  }

  const startEditPricing = (pricing: PricingOption) => {
    setEditingPricing(pricing.id)
    setShowNewPricing(true)
    pricingForm.setValue('name', pricing.name)
    pricingForm.setValue('description', pricing.description || '')
    pricingForm.setValue('ticketType', pricing.ticketType)
    pricingForm.setValue('priceUSD', pricing.priceUSD)
    pricingForm.setValue('priceIDR', pricing.priceIDR)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link
              href="/dashboard"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors mr-6"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
              <p className="text-sm text-gray-600">Manage pricing and payment information</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Payment Information */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center space-x-3 mb-4">
            <CreditCard className="h-6 w-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Payment Information</h2>
          </div>
          
          <form onSubmit={paymentForm.handleSubmit(onSubmitPaymentInfo)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bank Transfer Information
              </label>
              <textarea
                {...paymentForm.register('paymentInfo')}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="Enter bank transfer information..."
              />
              {paymentForm.formState.errors.paymentInfo && (
                <p className="mt-1 text-sm text-red-600">
                  {paymentForm.formState.errors.paymentInfo.message}
                </p>
              )}
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>Update Payment Info</span>
            </button>
          </form>
        </div>

        {/* Pricing Options */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <DollarSign className="h-6 w-6 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">Pricing Options</h2>
            </div>
            <button
              onClick={() => {
                setShowNewPricing(true)
                setEditingPricing(null)
                pricingForm.reset()
              }}
              className="flex items-center space-x-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-lg hover:from-pink-600 hover:to-rose-600 transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Add Pricing</span>
            </button>
          </div>

          {/* Existing pricing options */}
          <div className="space-y-4 mb-6">
            {pricingOptions.map((pricing) => (
              <div key={pricing.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{pricing.name}</h3>
                    <p className="text-sm text-gray-600">{pricing.description}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-sm">
                        USD: ${pricing.priceUSD}
                      </span>
                      <span className="text-sm">
                        IDR: Rp {pricing.priceIDR.toLocaleString('id-ID')}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        pricing.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {pricing.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => startEditPricing(pricing)}
                      className="text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deletePricing(pricing.id)}
                      className="text-red-600 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* New/Edit pricing form */}
          {showNewPricing && (
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-md font-medium text-gray-900 mb-4">
                {editingPricing ? 'Edit Pricing Option' : 'Add New Pricing Option'}
              </h3>
              
              <form onSubmit={pricingForm.handleSubmit(onSubmitPricing)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name
                    </label>
                    <input
                      {...pricingForm.register('name')}
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="e.g., Single Day Entry"
                    />
                    {pricingForm.formState.errors.name && (
                      <p className="mt-1 text-sm text-red-600">
                        {pricingForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ticket Type
                    </label>
                    <select
                      {...pricingForm.register('ticketType')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    >
                      <option value="SINGLE_DAY">Single Day</option>
                      <option value="THREE_DAY">Three Day</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (USD)
                    </label>
                    <input
                      {...pricingForm.register('priceUSD', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="0.00"
                    />
                    {pricingForm.formState.errors.priceUSD && (
                      <p className="mt-1 text-sm text-red-600">
                        {pricingForm.formState.errors.priceUSD.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price (IDR)
                    </label>
                    <input
                      {...pricingForm.register('priceIDR', { valueAsNumber: true })}
                      type="number"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="0"
                    />
                    {pricingForm.formState.errors.priceIDR && (
                      <p className="mt-1 text-sm text-red-600">
                        {pricingForm.formState.errors.priceIDR.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    {...pricingForm.register('description')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    placeholder="Optional description..."
                  />
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewPricing(false)
                      setEditingPricing(null)
                      pricingForm.reset()
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center space-x-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-2 rounded-lg hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    <span>{editingPricing ? 'Update' : 'Create'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
