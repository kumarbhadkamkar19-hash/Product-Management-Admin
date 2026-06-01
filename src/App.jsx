import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'

import Register from './pages/auth/Register'
import Login from './pages/auth/Login'
import Dashboard from './pages/dashboard/Dashboard'
import Profile from './pages/Profile'
import Categories from './pages/categories/Categories'
import SubCategories from './pages/subcategories/SubCategories'
import Attributes from './pages/attributes/Attributes'
import Products from './pages/products/Products'
import Placeholder from './pages/Placeholder'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Protected */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="categories" element={<Categories />} />
            <Route path="sub-categories" element={<SubCategories />} />
            <Route path="attributes" element={<Attributes />} />
            <Route path="products" element={<Products />} />
            <Route path="contact-page" element={<Placeholder title="Contact Page" />} />
            <Route path="enquiry" element={<Placeholder title="Contact Enquiry" />} />
            <Route path="about" element={<Placeholder title="About" />} />
            <Route path="reviews" element={<Placeholder title="Reviews" />} />
            <Route path="certificates" element={<Placeholder title="Certificates" />} />
            <Route path="blog" element={<Placeholder title="Blog" />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
