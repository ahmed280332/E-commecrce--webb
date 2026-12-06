import { Link, useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ShoppingCart,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Cart() {
  const navigate = useNavigate()

  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
    cartCount,
  } = useCart()

  const { theme, publishedConfig } = useTheme()

  const colors =
    publishedConfig?.components?.cart?.[theme] || {}

  const styles = {
    page: {
      backgroundColor: colors.background || 'var(--store-cart-background)',
      color: colors.text || 'var(--store-cart-text)',
    },
    card: {
      backgroundColor: colors.card || 'var(--store-cart-card)',
      borderColor: colors.border || 'var(--store-cart-border)',
    },
    muted: {
      color: colors.muted || 'var(--store-cart-muted)',
    },
    text: {
      color: colors.text || 'var(--store-cart-text)',
    },
    control: {
      backgroundColor:
        colors.controlBackground || 'var(--store-cart-control-background)',
      borderColor: colors.border || 'var(--store-cart-border)',
      color: colors.text || 'var(--store-cart-text)',
    },
    checkoutButton: {
      backgroundColor:
        colors.buttonBackground || 'var(--store-cart-button-background)',
      color:
        colors.buttonText || 'var(--store-cart-button-text)',
    },
    iconBackground: {
      backgroundColor:
        colors.controlBackground || 'var(--store-cart-control-background)',
    },
  }

  const formatPrice = (price) =>
    `Rs. ${Number(price).toLocaleString('en-PK')}`

  if (cart.length === 0) {
    return (
      <div
        className="min-h-[75vh] px-4 py-20"
        style={styles.page}
      >
        <div
          className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border px-6 py-16 text-center"
          style={styles.card}
        >
          <div
            className="mb-6 flex h-24 w-24 items-center justify-center rounded-full"
            style={styles.iconBackground}
          >
            <ShoppingBag
              size={42}
              style={{ color: 'var(--store-accent)' }}
            />
          </div>

          <h1 className="text-3xl font-bold" style={styles.text}>
            Your Cart is Empty
          </h1>

          <p
            className="mt-3 max-w-sm text-sm leading-6"
            style={styles.muted}
          >
            Looks like you haven't added anything to your cart yet.
            Explore our collection and find something you love.
          </p>

          <Link
            to="/"
            className="store-cart-button mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 font-semibold transition"
            style={styles.checkoutButton}
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen px-4 py-12 sm:px-6 lg:py-16"
      style={styles.page}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium transition"
            style={styles.muted}
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="mb-2 text-xs font-bold uppercase tracking-[0.2em]"
                style={{ color: 'var(--store-accent)' }}
              >
                Your Selection
              </p>

              <h1 className="text-3xl font-bold sm:text-4xl" style={styles.text}>
                Shopping Cart
              </h1>

              <p className="mt-2 text-sm" style={styles.muted}>
                {cartCount} {cartCount === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>

            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to clear your cart?')) {
                  clearCart()
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              Clear Cart
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-5 rounded-2xl border p-4 sm:flex-row sm:items-center sm:p-5"
                style={styles.card}
              >
                <div
                  className="h-28 w-full shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-28"
                  style={styles.iconBackground}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package
                        size={32}
                        style={{ color: 'var(--store-accent)' }}
                      />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    className="line-clamp-2 text-lg font-bold"
                    style={styles.text}
                  >
                    {item.name}
                  </h2>

                  <p className="mt-2 text-sm" style={styles.muted}>
                    Unit Price: {formatPrice(item.price)}
                  </p>

                  <p className="mt-1 text-xs" style={styles.muted}>
                    {item.stock} available
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div
                      className="flex items-center overflow-hidden rounded-full border"
                      style={styles.control}
                    >
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="p-2.5 transition hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-30"
                        style={styles.text}
                      >
                        <Minus size={15} />
                      </button>

                      <span
                        className="min-w-10 text-center text-sm font-bold"
                        style={styles.text}
                      >
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        aria-label="Increase quantity"
                        className="p-2.5 transition hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-30"
                        style={styles.text}
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-xs" style={styles.muted}>
                        Item Total
                      </p>

                      <p className="text-lg font-bold" style={styles.text}>
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${item.name}`}
                  title="Remove product"
                  className="self-end rounded-full p-3 text-red-500 transition hover:bg-red-50 sm:self-start"
                >
                  <Trash2 size={19} />
                </button>
              </div>
            ))}
          </div>

          <div
            className="sticky top-24 rounded-2xl border p-6"
            style={styles.card}
          >
            <h2 className="text-xl font-bold" style={styles.text}>
              Order Summary
            </h2>

            <div
              className="mt-6 space-y-4 border-b pb-6"
              style={{ borderColor: colors.border || 'var(--store-cart-border)' }}
            >
              <div className="flex justify-between text-sm">
                <span style={styles.muted}>
                  Subtotal ({cartCount} items)
                </span>

                <span className="font-semibold" style={styles.text}>
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span style={styles.muted}>Shipping</span>

                <span className="font-semibold text-emerald-600">
                  Calculated at checkout
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between py-6">
              <span className="font-bold" style={styles.text}>
                Total
              </span>

              <span className="text-2xl font-extrabold" style={styles.text}>
                {formatPrice(cartTotal)}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="store-cart-button flex w-full items-center justify-center gap-2 rounded-full py-4 font-bold transition"
              style={styles.checkoutButton}
            >
              <ShoppingCart size={19} />
              Proceed to Checkout
            </button>

            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <ShieldCheck
                  size={20}
                  className="shrink-0"
                  style={{ color: 'var(--store-accent)' }}
                />
                <p className="text-xs" style={styles.muted}>
                  Secure shopping experience
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Truck
                  size={20}
                  className="shrink-0"
                  style={{ color: 'var(--store-accent)' }}
                />
                <p className="text-xs" style={styles.muted}>
                  Delivery details at checkout
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}