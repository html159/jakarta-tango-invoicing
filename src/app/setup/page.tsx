'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Database, Loader } from 'lucide-react'

export default function SetupPage() {
  const [initializing, setInitializing] = useState(false)
  const [initialized, setInitialized] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const initializeDatabase = async () => {
    setInitializing(true)
    setError('')
    
    try {
      const response = await fetch('/api/init', {
        method: 'POST',
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setInitialized(true)
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      } else {
        setError(data.error || 'Failed to initialize database')
      }
    } catch (error) {
      setError('Failed to initialize database')
    } finally {
      setInitializing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Database className="h-8 w-8 text-pink-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Jakarta Tango Marathon
          </h1>
          <p className="text-gray-600">Invoicing System Setup</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {!initialized ? (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Initialize Database
                </h2>
                <p className="text-gray-600 mb-6">
                  Click the button below to set up the initial database with default users and pricing.
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                onClick={initializeDatabase}
                disabled={initializing}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 px-4 rounded-lg font-medium hover:from-pink-600 hover:to-rose-600 focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
              >
                {initializing ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    <span>Initializing...</span>
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4" />
                    <span>Initialize Database</span>
                  </>
                )}
              </button>

              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">Default Accounts:</h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <p><strong>Super Admin:</strong> admin / ganchoboleo</p>
                  <p><strong>Sales Admin:</strong> sales / tango</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Setup Complete!
                </h2>
                <p className="text-gray-600">
                  Database has been initialized successfully. Redirecting to login...
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
