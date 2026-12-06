import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Footer() {
  const { theme, publishedConfig } = useTheme()

  const whatsapp = import.meta.env.VITE_WHATSAPP_NUMBER || ''
  const email = import.meta.env.VITE_STORE_EMAIL || ''

  const colors =
    publishedConfig?.components?.footer?.[theme] || {}

  const footerStyle = {
    backgroundColor: colors.background || 'var(--store-footer-background)',
    color: colors.text || 'var(--store-footer-text)',
    borderColor: colors.border || 'var(--store-footer-border)',
  }

  const headingStyle = {
    color: colors.heading || 'var(--store-footer-heading)',
  }

  const linkStyle = {
    color: colors.link || 'var(--store-footer-link)',
  }

  const iconStyle = {
    color: colors.icon || 'var(--store-footer-icon)',
  }

  const brandName = publishedConfig?.brandName || 'MyStore'

  return (
    <footer
      id="footer"
      className="border-t"
      style={footerStyle}
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            to="/"
            className="text-2xl font-extrabold"
            style={headingStyle}
          >
            {brandName}.
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-7">
            Quality products, a simple shopping experience and reliable customer support.
          </p>
        </div>

        <div>
          <h3
            className="font-bold"
            style={headingStyle}
          >
            Quick Links
          </h3>

          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link to="/" style={linkStyle}>Home</Link>
            <a href="/#shop" style={linkStyle}>Shop</a>
            <a href="/#faq" style={linkStyle}>FAQs</a>
            <Link to="/admin/login" style={linkStyle}>Admin Login</Link>
          </div>
        </div>

        <div>
          <h3
            className="font-bold"
            style={headingStyle}
          >
            Customer Support
          </h3>

          <div className="mt-4 flex flex-col gap-3 text-sm">
            <a href="/#faq" style={linkStyle}>Delivery Information</a>
            <a href="/#faq" style={linkStyle}>Returns & Refunds</a>

            {email && (
              <a href={`mailto:${email}`} style={linkStyle}>
                Email Support
              </a>
            )}

            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                style={linkStyle}
              >
                WhatsApp Support
              </a>
            )}
          </div>
        </div>

        <div>
          <h3
            className="font-bold"
            style={headingStyle}
          >
            Secure Payments
          </h3>

          <div className="mt-4 flex items-center gap-2 text-sm">
            <ShieldCheck
              size={19}
              style={iconStyle}
            />
            <span>Secure checkout</span>
          </div>

          <p className="mt-3 text-sm">
            PayPal payment availability depends on store settings.
          </p>
        </div>
      </div>

      <div
        className="border-t px-5 py-6 text-center text-sm"
        style={{ borderColor: colors.border || 'var(--store-footer-border)' }}
      >
        © {new Date().getFullYear()} {brandName}. All rights reserved.
      </div>
    </footer>
  )
}