import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Tag, Layers, Sliders, Package, TrendingUp, Users, ShoppingBag, CheckCircle, Clock } from 'lucide-react'
import api from '../../services/api'

const StatCard = ({ icon: Icon, label, value, color, bg, sub }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
      <Icon size={22} className={color} />
    </div>
    <div>
      <p className="text-2xl font-semibold text-gray-900">
        {value === null ? (
          <span className="inline-block w-10 h-6 bg-gray-100 rounded animate-pulse" />
        ) : value}
      </p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
)

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    categories: null,
    activeCategories: null,
    subCategories: null,
    attributes: null,
    products: null,
    publishedProducts: null,
    draftProducts: null,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [cats, subs, attrs, prods, published] = await Promise.allSettled([
          api.get('/categories?limit=1'),
          api.get('/categories?limit=1&status=active'),     // active categories count
          api.get('/attributes?limit=1'),
          api.get('/products?limit=1'),
          api.get('/products?limit=1&status=published'),
        ])

        // Backend returns: { success, data: [...], pagination: { total } }
        const get = (result) => result.value?.data?.pagination?.total ?? 0

        const totalCats   = get(cats)
        const activeCats  = get(subs)       // active categories
        const totalAttrs  = get(attrs)
        const totalProds  = get(prods)
        const pubProds    = get(published)

        // SubCategories — fetch all active categories then count subs
        // Use a simple approach: get sub-categories for first category
        // Better: backend doesn't have a global sub-category count endpoint
        // so we approximate with the pagination total from one category
        // or just show '—' if not available
        let totalSubs = 0
        try {
          // Try to get subcategories count — no global endpoint, so skip or use attributes
          totalSubs = 0
        } catch {}

        setStats({
          categories: totalCats,
          activeCategories: activeCats,
          subCategories: totalSubs,
          attributes: totalAttrs,
          products: totalProds,
          publishedProducts: pubProds,
          draftProducts: totalProds - pubProds,
        })
      } catch {
        setStats({ categories: 0, activeCategories: 0, subCategories: 0, attributes: 0, products: 0, publishedProducts: 0, draftProducts: 0 })
      }
    }
    fetchStats()
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div>
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          {greeting}, {user?.name || user?.email?.split('@')[0] || 'Admin'} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-1">Here's an overview of your product catalog.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Tag}
          label="Total Categories"
          value={stats.categories}
          color="text-blue-600"
          bg="bg-blue-50"
          sub={stats.activeCategories !== null ? `${stats.activeCategories} active` : null}
        />
        <StatCard
          icon={Sliders}
          label="Total Attributes"
          value={stats.attributes}
          color="text-amber-600"
          bg="bg-amber-50"
        />
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats.products}
          color="text-green-600"
          bg="bg-green-50"
          sub={stats.publishedProducts !== null ? `${stats.publishedProducts} published` : null}
        />
        <StatCard
          icon={Clock}
          label="Draft Products"
          value={stats.draftProducts}
          color="text-yellow-600"
          bg="bg-yellow-50"
          sub="Pending publish"
        />
      </div>

      {/* Published vs Draft bar */}
      {stats.products > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Product Status Overview</h2>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block" />Published ({stats.publishedProducts})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" />Draft ({stats.draftProducts})</span>
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div
              className="h-3 bg-green-400 rounded-full transition-all duration-700"
              style={{ width: `${stats.products > 0 ? (stats.publishedProducts / stats.products) * 100 : 0}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-gray-400">
            <span>0</span>
            <span>{stats.products} total</span>
          </div>
        </div>
      )}

      {/* Quick Links */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Add Category',     href: '/categories',     icon: Tag,     color: 'text-blue-600',   bg: 'bg-blue-50 hover:bg-blue-100' },
            { label: 'Add Sub-Category', href: '/sub-categories', icon: Layers,  color: 'text-purple-600', bg: 'bg-purple-50 hover:bg-purple-100' },
            { label: 'Add Attribute',    href: '/attributes',     icon: Sliders, color: 'text-amber-600',  bg: 'bg-amber-50 hover:bg-amber-100' },
            { label: 'Add Product',      href: '/products',       icon: Package, color: 'text-green-600',  bg: 'bg-green-50 hover:bg-green-100' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-colors cursor-pointer ${item.bg}`}
            >
              <item.icon size={24} className={item.color} />
              <span className="text-xs font-medium text-gray-700 text-center">{item.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: TrendingUp,  label: 'Manage your product catalog efficiently', color: 'text-green-500',  bg: 'bg-green-50' },
          { icon: Users,       label: 'Control permissions and admin access',    color: 'text-blue-500',   bg: 'bg-blue-50' },
          { icon: ShoppingBag, label: 'Organise categories and attributes',      color: 'text-purple-500', bg: 'bg-purple-50' },
        ].map((item, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${item.bg}`}>
              <item.icon size={18} className={item.color} />
            </div>
            <p className="text-sm text-gray-600">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}