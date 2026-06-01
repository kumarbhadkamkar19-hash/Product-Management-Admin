import { useState, useEffect } from 'react'
import { GripVertical, Pencil, Trash2, X, Check, Plus } from 'lucide-react'
import api from '../../services/api'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error, setError] = useState('')
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const fetchCategories = async () => {
    setFetchLoading(true)
    try {
      // Backend returns: { success, data: [...], pagination: {...} }
      const { data } = await api.get('/categories?limit=100')
      setCategories(data.data || [])  // ✅ data.data — fixed
    } catch {
      setError('Failed to load categories')
    } finally {
      setFetchLoading(false)
    }
  }

  useEffect(() => { fetchCategories() }, [])

  const handleAdd = async () => {
    if (!name.trim()) { setError('Category name is required'); return }
    setLoading(true)
    setError('')
    try {
      // Backend returns: { success, message, data: {...} }
      const { data } = await api.post('/categories', { name: name.trim() })
      setCategories((prev) => [data.data, ...prev])  // ✅ data.data — fixed
      setName('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add category')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (id) => {
    if (!editName.trim()) return
    setError('')
    try {
      // Backend returns: { success, message, data: {...} }
      const { data } = await api.put(`/categories/${id}`, { name: editName.trim() })
      setCategories((prev) =>
        prev.map((c) => (c._id === id ? data.data : c))  // ✅ data.data — fixed
      )
      setEditId(null)
      setEditName('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update')
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/categories/${id}`)
      setCategories((prev) => prev.filter((c) => c._id !== id))
      setDeleteId(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete')
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Category Management</h1>

      {/* Add Input */}
      <div className="flex gap-2 mb-4">
        <input
          value={name}
          onChange={(e) => { setName(e.target.value); setError('') }}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Enter Category Name"
          className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={handleAdd}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          <Plus size={16} />
          {loading ? 'Adding...' : 'Add'}
        </button>
      </div>

      {error && (
        <div className="mb-3 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-2 text-red-400 hover:text-red-600">
            <X size={14} />
          </button>
        </div>
      )}

      {/* List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {fetchLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            No categories found. Add one above.
          </div>
        ) : (
          categories.map((cat, i) => (
            <div
              key={cat._id}
              className={`flex items-center gap-4 px-4 py-3.5 ${
                i !== categories.length - 1 ? 'border-b border-gray-100' : ''
              } hover:bg-gray-50 transition-colors`}
            >
              {/* Drag handle */}
              <GripVertical size={18} className="text-gray-300 flex-shrink-0 cursor-grab" />

              {/* Name or edit input */}
              {editId === cat._id ? (
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleEdit(cat._id)
                    if (e.key === 'Escape') { setEditId(null); setEditName('') }
                  }}
                  autoFocus
                  className="flex-1 border border-blue-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <span className="flex-1 text-sm font-medium text-gray-700">
                  {cat.name}
                </span>
              )}

              {/* Status badge */}
              {editId !== cat._id && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  cat.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {cat.status}
                </span>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2">
                {editId === cat._id ? (
                  <>
                    <button
                      onClick={() => handleEdit(cat._id)}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                      title="Save"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => { setEditId(null); setEditName('') }}
                      className="p-1.5 text-gray-400 hover:bg-gray-100 rounded transition-colors"
                      title="Cancel"
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => { setEditId(cat._id); setEditName(cat.name); setError('') }}
                      className="px-3 py-1.5 border border-blue-500 text-blue-500 hover:bg-blue-50 text-xs font-medium rounded transition-colors"
                    >
                      Edit
                    </button>
                    {deleteId === cat._id ? (
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">Sure?</span>
                        <button
                          onClick={() => handleDelete(cat._id)}
                          className="px-2 py-1 bg-red-500 text-white text-xs rounded transition-colors hover:bg-red-600"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setDeleteId(null)}
                          className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded transition-colors hover:bg-gray-300"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteId(cat._id)}
                        className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Count */}
      {!fetchLoading && categories.length > 0 && (
        <p className="mt-3 text-xs text-gray-400 text-right">
          Total: {categories.length} categor{categories.length === 1 ? 'y' : 'ies'}
        </p>
      )}
    </div>
  )
}