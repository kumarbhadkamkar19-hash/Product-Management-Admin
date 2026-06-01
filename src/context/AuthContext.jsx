import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('adminToken'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('adminUser')
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('adminUser')
        localStorage.removeItem('adminToken')
        setToken(null)
      }
    }
    setLoading(false)
  }, [])

  const login = (userData, tok) => {
    setUser(userData)
    setToken(tok)
    localStorage.setItem('adminToken', tok)
    localStorage.setItem('adminUser', JSON.stringify(userData))
  }

  const updateUser = (userData) => {
    setUser(userData)
    localStorage.setItem('adminUser', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
