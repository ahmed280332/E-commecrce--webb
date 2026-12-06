
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { ThemeProvider } from "./context/ThemeContext.jsx"
import { AuthProvider } from "./context/AuthContext.jsx"
import { CartProvider } from "./context/CartContext.jsx"
import Checkout from "./pages/Checkout.jsx"

import StoreLayout from "./layouts/StoreLayout.jsx"
import Home from "./pages/Home.jsx"
import ProductDetails from "./pages/ProductDetails.jsx"
import Cart from "./pages/Cart.jsx"

import AdminLogin from "./pages/admin/AdminLogin.jsx"
import AdminDashboard from "./pages/admin/AdminDashboard.jsx"
import ProtectedAdmin from "./components/ProtectedAdmin.jsx"

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Store */}
              <Route element={<StoreLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/product/:slug" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
              </Route>

              {/* Admin Login */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Dashboard */}
              <Route element={<ProtectedAdmin />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
