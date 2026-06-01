import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { User, LogOut } from 'lucide-react'

export default function Navbar() {
  const [show, setShow] = useState(false)
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const dropRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setShow(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
      <span className="text-sm text-gray-500">{user?.email || ''}</span>

      <div className="relative" ref={dropRef}>
        <button
          onClick={() => setShow(!show)}
          className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center hover:bg-gray-200 transition-colors"
        >
          <User size={18} className="text-gray-600" />
        </button>

        {show && (
          <div className="absolute right-0 top-11 bg-white shadow-lg border border-gray-100 rounded-xl w-44 z-50 py-1 overflow-hidden">
            <button
              onClick={() => { navigate('/profile'); setShow(false) }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <User size={15} />
              Profile
            </button>
            <div className="h-px bg-gray-100 mx-3" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
