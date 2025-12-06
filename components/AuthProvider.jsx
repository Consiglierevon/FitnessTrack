'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Apply user's theme when user changes
  useEffect(() => {
    if (user && typeof window !== 'undefined') {
      console.log('🎨 Applying theme:', user.theme)
      if (user.theme === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    } else {
      // For non-authenticated pages (login, register), always use light mode
      document.documentElement.classList.remove('dark')
    }
  }, [user])

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        const response = await fetch('/api/auth/profile', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          const userData = await response.json()
          console.log('👤 User data loaded:', userData)
          setUser(userData)
        } else if (response.status === 401) {
          localStorage.removeItem('token')
          setUser(null)
        }
      }
    } catch (error) {
      console.error('Auth check error:', error)
    } finally {
      setLoading(false)
    }
  }

  // Function to update theme only
  const updateTheme = async (theme) => {
    if (!user) return { success: false, error: 'Not authenticated' }
    
    try {
      const token = localStorage.getItem('token')
      console.log('🔄 Updating theme to:', theme)
      
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ theme })
      })

      const data = await response.json()
      console.log('✅ Theme update response:', data)
      
      if (response.ok) {
        // Update user in state with new theme
        setUser(prev => ({ ...prev, theme: data.theme }))
        
        // Apply the theme immediately - IMPORTANT!
        if (data.theme === 'dark') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
        
        return { success: true, theme: data.theme }
      } else {
        return { 
          success: false, 
          error: data.message || 'Failed to update theme' 
        }
      }
    } catch (error) {
      console.error('❌ Theme update error:', error)
      return { 
        success: false, 
        error: 'Network error. Please try again.' 
      }
    }
  }

  // Toggle theme function
  const toggleTheme = async () => {
    if (!user) return
    
    const newTheme = user.theme === 'light' ? 'dark' : 'light'
    console.log('🔄 Toggling theme from', user.theme, 'to', newTheme)
    const result = await updateTheme(newTheme)
    
    if (result.success) {
      console.log('✅ Theme toggled successfully to:', result.theme)
    } else {
      console.error('❌ Failed to toggle theme:', result.error)
    }
  }

  // Function to update all settings
  const updateSettings = async (settingsData) => {
    if (!user) return { success: false, error: 'Not authenticated' }
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settingsData)
      })

      const data = await response.json()
      
      if (response.ok) {
        // Update user theme if theme was changed
        if (settingsData.theme && settingsData.theme !== user.theme) {
          setUser(prev => ({ ...prev, theme: data.theme }))
          
          // Apply the theme
          if (data.theme === 'dark') {
            document.documentElement.classList.add('dark')
          } else {
            document.documentElement.classList.remove('dark')
          }
        }
        
        return { success: true, settings: data }
      } else {
        return { 
          success: false, 
          error: data.message || 'Failed to update settings' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error. Please try again.' 
      }
    }
  }

  const login = async (email, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()
      
      if (response.ok) {
        localStorage.setItem('token', data.token)
        
        // Fetch user with settings (theme)
        const userResponse = await fetch('/api/auth/profile', {
          headers: { 
            'Authorization': `Bearer ${data.token}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (userResponse.ok) {
          const userData = await userResponse.json()
          setUser(userData)
        }
        
        return { success: true, user: data.user }
      } else {
        return { 
          success: false, 
          error: data.message || 'Login failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error. Please try again.' 
      }
    }
  }

  const logout = async () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        await fetch('/api/auth/logout', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('token')
      setUser(null)
      router.push('/login')
    }
  }

  const register = async (userData) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      })

      const data = await response.json()
      
      if (response.ok) {
        localStorage.setItem('token', data.token)
        
        // Fetch user with settings (theme)
        const userResponse = await fetch('/api/auth/profile', {
          headers: { 
            'Authorization': `Bearer ${data.token}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (userResponse.ok) {
          const userData = await userResponse.json()
          setUser(userData)
        }
        
        return { success: true, user: data.user }
      } else {
        return { 
          success: false, 
          error: data.message || 'Registration failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error. Please try again.' 
      }
    }
  }

  const updateProfile = async (profileData) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      })

      const data = await response.json()
      
      if (response.ok) {
        setUser(data)
        return { success: true, user: data }
      } else {
        return { 
          success: false, 
          error: data.message || 'Update failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error. Please try again.' 
      }
    }
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      logout, 
      register, 
      updateProfile,
      updateTheme,
      updateSettings,
      toggleTheme,
      checkUser,
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)