import { useState, useEffect } from 'react'
import { GripVertical, X, Check, Plus } from 'lucide-react'
import api from '../../services/api'

export default function SubCategories() {
  const [categories, setCategories] = useState([])
  const [subCategories, setSubCategories] = useState([])
  const [selectedCat, setSelectedCat] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(false)
  const [error, setError] = useState('')
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  // Fetch all categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const { data } = await api.get('/categories?limit=100&status=active')
        setCategories(data.data || []) // ✅ fixed
      } catch {
        setError('Failed to load categories')
      }
    }
    fetchCats()
  }, [])

  // Fetch sub-categories when category selected
  useEffect(() => {
    if (!selectedCat) { setSubCategories([]); return }
    const fetchSubs = async () => {
      setFetchLoading(true)
      try {
        const { data } = await api.get(`/sub-categories/${selectedCat}?limit=100`)
        setSubCategories(data.data || []) // ✅ fixed
      } catch {
        setError('Failed to load sub-categories')
      } finally {
        setFetchLoading(false)
      }
    }
    fetchSubs()
  }, [selectedCat])

  const handleAdd = async () => {
    if (!selectedCat) { setError('Please select a category first'); return }
    if (!name.trim()) { setError('Sub-category name is required'); return }
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/sub-categories', {
        name: name.trim(),
        category: selectedCat, // ✅ fixed — backend expects 'category' not 'categoryId'
      })
      setSubCategories((prev) => [data.data, ...prev]) // ✅ fixed
      setName('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add sub-category')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (id) => {
    if (!editName.trim()) return
    setError('')
    try {
      const { data } = await api.put(`/sub-categories/${id}`, { name: editName.trim() })
      setSubCategories((prev) =>
        prev.map((s) => (s._id === id ? data.data : s)) // ✅ fixed
      )
      setEditId(null)
      setEditName('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update')
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/sub-categories/${id}`)
      setSubCategories((prev) => prev.filter((s) => s._id !== id))
      setDeleteId(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete')
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Sub-Category Management</h1>

      {/* Select Category + Add */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Category</label>
        <select
          value={selectedCat}
          onChange={(e) => { setSelectedCat(e.target.value); setError(''); setSubCategories([]) }}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">-- Select Category --</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>{cat.name}</option>
          ))}
        </select>

        <div className="flex gap-2 mt-4">
          <input
            value={name}
            onChange={(e) => { setName(e.target.value); setError('') }}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Enter Sub-Category Name"
            disabled={!selectedCat}
            className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
          />
          <button
            onClick={handleAdd}
            disabled={loading || !selectedCat}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            <Plus size={16} />
            {loading ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-3 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-2 text-red-400 hover:text-red-600">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Sub-Category List */}
      {selectedCat && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {fetchLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
            </div>
          ) : subCategories.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              No sub-categories found. Add one above.
            </div>
          ) : (
            subCategories.map((sub, i) => (
              <div
                key={sub._id}
                className={`flex items-center gap-4 px-4 py-3.5 ${
                  i !== subCategories.length - 1 ? 'border-b border-gray-100' : ''
                } hover:bg-gray-50 transition-colors`}
              >
                <GripVertical size={18} className="text-gray-300 flex-shrink-0 cursor-grab" />

                {editId === sub._id ? (
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleEdit(sub._id)
                      if (e.key === 'Escape') { setEditId(null); setEditName('') }
                    }}
                    autoFocus
                    className="flex-1 border border-blue-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <span className="flex-1 text-sm font-medium text-gray-700">{sub.name}</span>
                )}

                {/* Status badge */}
                {editId !== sub._id && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    sub.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {sub.status}
                  </span>
                )}

                <div className="flex items-center gap-2">
                  {editId === sub._id ? (
                    <>
                      <button
                        onClick={() => handleEdit(sub._id)}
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
                        onClick={() => { setEditId(sub._id); setEditName(sub.name); setError('') }}
                        className="px-3 py-1.5 border border-blue-500 text-blue-500 hover:bg-blue-50 text-xs font-medium rounded transition-colors"
                      >
                        Edit
                      </button>
                      {deleteId === sub._id ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">Sure?</span>
                          <button
                            onClick={() => handleDelete(sub._id)}
                            className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeleteId(null)}
                            className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteId(sub._id)}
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
      )}

      {/* Count */}
      {selectedCat && !fetchLoading && subCategories.length > 0 && (
        <p className="mt-3 text-xs text-gray-400 text-right">
          Total: {subCategories.length} sub-categor{subCategories.length === 1 ? 'y' : 'ies'}
        </p>
      )}
    </div>
  )
}