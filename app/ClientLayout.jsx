'use client'

import Navbar from '@/components/Navbar.jsx'
import { AuthProvider } from '@/components/AuthProvider.jsx'
import { Toaster } from 'react-hot-toast'

export default function ClientLayout({ children }) {
  return (
    <AuthProvider>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <Toaster position="top-right" />
    </AuthProvider>
  )
}
