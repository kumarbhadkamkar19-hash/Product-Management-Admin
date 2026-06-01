import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { User, Mail, Phone, Building2, Globe, MapPin, Lock, CheckCircle } from 'lucide-react'
import api from '../services/api'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [password, setPassword] = useState('')
  const [pwLoading, setPwLoading] = useState(false)
  const [pwMsg, setPwMsg] = useState('')
  const [pwError, setPwError] = useState('')
  
  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (!password || password.length < 6) {
      setPwError('Password must be at least 6 characters')
      return
    }
    setPwLoading(true)
    setPwMsg('')
    setPwError('')
    try {
      await api.put('/admin/profile', { password })
      setPwMsg('Password updated successfully!')
      setPassword('')
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to update password')
    } finally {
      setPwLoading(false)
    }
  }
      
  const permissions = user?.permissions || [
    'about — create', 'about — delete', 'about — read', 'about — update',
    'attribute — create', 'attribute — delete', 'attribute — read', 'attribute — update',
    'blog — create', 'blog — delete', 'blog — read', 'blog — update',
    'category — create', 'category — delete', 'category — read', 'category — update',
    'certificate — create', 'certificate — delete', 'certificate — read', 'certificate — update',
    'contact-page — create', 'contact-page — delete', 'contact-page — read', 'contact-page — update',
    'enquiry — create', 'enquiry — delete', 'enquiry — read', 'enquiry — update',
    'permission — read', 'product — create', 'product — delete', 'product — read',
    'product — update', 'review — create', 'review — delete', 'review — read',
    'review — update', 'sub-category — create', 'sub-category — delete', 'sub-category — read',
    'sub-category — update', 'user — read',
  ]

  const roles = user?.roles || ['Admin']

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: User Info */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {/* Avatar */}
          <div className="flex flex-col items-center pb-6 border-b border-gray-100 mb-6">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <User size={40} className="text-blue-400" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 uppercase">
              {user?.name || 'Admin User'}
            </h2>
            <p className="text-sm text-gray-500">{user?.email || ''}</p>
          </div>

          {/* Info rows */}
          <div className="flex flex-col gap-4">
            {[
              { icon: Phone, label: 'Mobile', value: user?.mobile || '—' },
              { icon: Building2, label: 'Company', value: user?.company || '—' },
              { icon: Globe, label: 'Domain', value: user?.domain || '—' },
              { icon: MapPin, label: 'Address', value: user?.address || '—' },
            ].map((row) => (
              <div key={row.label} className="flex items-start gap-3">
                <row.icon size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-sm font-medium text-gray-700">{row.label}: </span>
                  <span className="text-sm text-gray-600">{row.value}</span>
                </div>
              </div>
            ))}

            {/* Status badges */}
            <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Status:</span>
                <span className="px-3 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  Active
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Action Status:</span>
                <span className="px-3 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  Activated
                </span>
              </div>
            </div>
          </div>

          {/* Update Password */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <form onSubmit={handleUpdatePassword} className="flex flex-col gap-3">
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setPwError(''); setPwMsg('') }}
                placeholder="New Password"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
              {pwError && <p className="text-xs text-red-500">{pwError}</p>}
              {pwMsg && (
                <div className="flex items-center gap-2 text-green-600 text-xs">
                  <CheckCircle size={14} />
                  {pwMsg}
                </div>
              )}
              <button
                type="submit"
                disabled={pwLoading}
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-medium py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
              >
                {pwLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Roles + Permissions */}
        <div className="flex flex-col gap-4">
          {/* Assigned Roles */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-3">Assigned Roles</h3>
            <div className="flex flex-wrap gap-2">
              {roles.map((role) => (
                <span
                  key={role}
                  className="px-4 py-1.5 bg-gray-800 text-white text-sm font-medium rounded-lg"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          {/* Permissions */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 flex-1">
            <h3 className="text-base font-semibold text-gray-900 mb-3">Permissions</h3>
            <div className="flex flex-wrap gap-2">
              {permissions.map((perm) => (
                <span
                  key={perm}
                  className="px-3 py-1 bg-gray-700 text-gray-100 text-xs rounded-lg"
                >
                  {perm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
