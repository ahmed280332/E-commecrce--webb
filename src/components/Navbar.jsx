import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Menu,
  X,
  ShoppingBag,
  Moon,
  Sun,
  MessageCircle,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { useCart } from '../context/CartContext.jsx'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const { theme, toggleTheme, publishedConfig } = useTheme()
  const { cartCount } = useCart()

  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || ''

  const whatsappLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber}`
    : null

  const colors =
    publishedConfig?.components?.navbar?.[theme] || {}

  const closeMenu = () => setMenuOpen(false)

  const headerStyle = {
    backgroundColor: colors.background || 'var(--store-navbar-background)',
    color: colors.text || 'var(--store-navbar-text)',
    borderColor: colors.border || 'var(--store-navbar-border)',
  }

  const linkStyle = {
    color: colors.link || 'var(--store-navbar-link)',
  }

  const iconStyle = {
    color: colors.icon || 'var(--store-navbar-icon)',
  }

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur"
      style={headerStyle}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          onClick={closeMenu}
          className="text-xl font-extrabold tracking-tight"
          style={{ color: colors.text || 'var(--store-navbar-text)' }}
        >
          {publishedConfig?.brandName || 'MyStore'}.
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link to="/" className="nav-link" style={linkStyle}>
            Home
          </Link>
          <a href="/#shop" className="nav-link" style={linkStyle}>
            Shop
          </a>
          <a href="/#faq" className="nav-link" style={linkStyle}>
            FAQ
          </a>
          <a href="/#footer" className="nav-link" style={linkStyle}>
            Contact
          </a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
            style={iconStyle}
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="hidden rounded-full bg-emerald-500 p-2.5 text-white transition hover:bg-emerald-600 md:block"
            >
              <MessageCircle size={19} />
            </a>
          )}

          <Link
            to="/cart"
            onClick={closeMenu}
            aria-label={`Shopping cart, ${cartCount} items`}
            className="relative rounded-full p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
            style={iconStyle}
          >
            <ShoppingBag size={21} />

            {cartCount > 0 && (
              <span
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                style={{
                  backgroundColor:
                    colors.badgeBackground || 'var(--store-navbar-badge-background)',
                  color:
                    colors.badgeText || 'var(--store-navbar-badge-text)',
                }}
              >
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="rounded-lg p-2 md:hidden"
            style={iconStyle}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          className="border-t px-5 py-5 md:hidden"
          style={{
            backgroundColor: colors.background || 'var(--store-navbar-background)',
            borderColor: colors.border || 'var(--store-navbar-border)',
          }}
        >
          <div className="flex flex-col gap-5">
            <Link
              to="/"
              onClick={closeMenu}
              className="nav-link"
              style={linkStyle}
            >
              Home
            </Link>

            <a
              href="/#shop"
              onClick={closeMenu}
              className="nav-link"
              style={linkStyle}
            >
              Shop
            </a>

            <a
              href="/#faq"
              onClick={closeMenu}
              className="nav-link"
              style={linkStyle}
            >
              FAQ
            </a>

            <a
              href="/#footer"
              onClick={closeMenu}
              className="nav-link"
              style={linkStyle}
            >
              Contact
            </a>

            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-emerald-600"
              >
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  )
}