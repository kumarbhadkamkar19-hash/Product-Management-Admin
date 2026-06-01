import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  LayoutDashboard,
  Package,
  Tag,
  Layers,
  Sliders,
  BookOpen,
  Phone,
  MessageSquare,
  Info,
  Star,
  Award,
  FileText,
} from 'lucide-react'

const menuItems = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Product Details',
    icon: Package,
    sub: [
      { label: 'Category', path: '/categories', icon: Tag },
      { label: 'Sub-Category', path: '/sub-categories', icon: Layers },
      { label: 'Attributes', path: '/attributes', icon: Sliders },
      { label: 'Product Catalogue', path: '/products', icon: BookOpen },
    ],
  },
  // { label: 'Contact Page', path: '/contact-page', icon: Phone },
  // { label: 'Contact Enquiry', path: '/enquiry', icon: MessageSquare },
  // { label: 'About', path: '/about', icon: Info },
  // { label: 'Reviews', path: '/reviews', icon: Star },
  // { label: 'Certificates', path: '/certificates', icon: Award },
  // { label: 'Blog', path: '/blog', icon: FileText },
]

export default function Sidebar() {
  const [productOpen, setProductOpen] = useState(true)
  const { pathname } = useLocation()

  const isActive = (path) => pathname === path

  const isProductActive = menuItems[1].sub?.some((s) => pathname === s.path)

  return (
    <div className="w-64 min-h-screen bg-gray-900 text-white flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center">
            <span className="text-gray-900 font-bold text-sm">A</span>
          </div>
          <span className="font-semibold text-white text-base">Admin Panel</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        {menuItems.map((item) => {
          if (item.sub) {
            return (
              <div key={item.label} className="mb-1">
                <button
                  onClick={() => setProductOpen(!productOpen)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isProductActive
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon size={17} />
                    <span>{item.label}</span>
                  </div>
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${productOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {productOpen && (
                  <div className="ml-3 mt-1 pl-3 border-l border-gray-700 flex flex-col gap-0.5">
                    {item.sub.map((s) => (
                      <Link
                        key={s.path}
                        to={s.path}
                        className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                          isActive(s.path)
                            ? 'bg-gray-700 text-white'
                            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                        }`}
                      >
                        <s.icon size={15} />
                        {s.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg mb-1 transition-colors ${
                isActive(item.path)
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <item.icon size={17} />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
