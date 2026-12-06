
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { useCart } from '../context/CartContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import {
  LoaderCircle, Image as ImageIcon, ArrowLeft, ShoppingBag,
  Check, ShieldCheck, Truck, Minus, Plus, CheckCircle2,
} from 'lucide-react'

const DEFAULT_PRODUCT_STYLE = {
  light: {
    pageBackground: '#F7F3EA',
    text: '#29251F',
    muted: '#776C5D',
    accent: '#B49A72',
    imageBackground: '#F0EBE1',
    cardBackground: '#FFFFFF',
    border: '#E7E0D4',
    buttonBackground: '#29251F',
    buttonText: '#FFFFFF',
    buttonHover: '#B49A72',
    buttonHoverText: '#FFFFFF',
    controlBackground: '#FFFFFF',
  },
  dark: {
    pageBackground: '#101014',
    text: '#F0F1F2',
    muted: '#A1A6AF',
    accent: '#D1B78F',
    imageBackground: '#202126',
    cardBackground: '#202126',
    border: '#383A42',
    buttonBackground: '#E5E7EB',
    buttonText: '#101014',
    buttonHover: '#D1B78F',
    buttonHoverText: '#101014',
    controlBackground: '#292B30',
  },
}

function getProductStyle(config, productId, theme) {
  const productPages = config?.productPages || {}

  const defaultStyle = productPages.default?.[theme] || {}
  const individualStyle = productPages.products?.[productId]?.[theme] || {}

  return {
    ...DEFAULT_PRODUCT_STYLE[theme],
    ...defaultStyle,
    ...individualStyle,
  }
}

export function ProductDetailsPreview({ product, appearance, theme = 'light' }) {
  const [selectedImage, setSelectedImage] = useState(
    product?.product_images?.[0]?.image_url || ''
  )
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setSelectedImage(product?.product_images?.[0]?.image_url || '')
    setQuantity(1)
    setAdded(false)
  }, [product?.id])

  if (!product) {
    return (
      <div className="flex min-h-96 items-center justify-center text-gray-500">
        Select a product to preview its page.
      </div>
    )
  }

  const style = {
    ...DEFAULT_PRODUCT_STYLE[theme],
    ...(appearance || {}),
  }

  const images = product.product_images || []
  const hasDiscount =
    Number(product.sale_price) > 0 &&
    Number(product.sale_price) < Number(product.price)

  const displayPrice = hasDiscount ? product.sale_price : product.price

  const discountPercentage = hasDiscount
    ? Math.round(
        ((Number(product.price) - Number(product.sale_price)) /
          Number(product.price)) * 100
      )
    : 0

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(price || 0))

  const boxStyle = {
    backgroundColor: style.cardBackground,
    borderColor: style.border,
    color: style.text,
  }

  const buttonStyle = {
    backgroundColor: style.buttonBackground,
    color: style.buttonText,
  }

  return (
    <div
      className="min-h-full transition-colors"
      style={{ backgroundColor: style.pageBackground, color: style.text }}
    >
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8 flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm" style={{ color: style.muted }}>
            <ArrowLeft size={16} />
            Back to Store
          </span>
          <span className="text-xs uppercase tracking-widest" style={{ color: style.muted }}>
            Product Collection
          </span>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <div
              className="relative aspect-square overflow-hidden rounded-[28px] border"
              style={{
                backgroundColor: style.imageBackground,
                borderColor: style.border,
              }}
            >
              {hasDiscount && (
                <span
                  className="absolute left-5 top-5 z-10 rounded-full px-4 py-2 text-xs font-bold"
                  style={{ backgroundColor: style.buttonBackground, color: style.buttonText }}
                >
                  SAVE {discountPercentage}%
                </span>
              )}

              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ImageIcon size={70} style={{ color: style.accent }} />
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {images.map((image) => (
                  <button
                    key={image.id || image.image_url}
                    type="button"
                    onClick={() => setSelectedImage(image.image_url)}
                    className="aspect-square overflow-hidden rounded-xl border-2"
                    style={{
                      borderColor: selectedImage === image.image_url
                        ? style.accent
                        : style.border,
                    }}
                  >
                    <img
                      src={image.image_url}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { icon: ShieldCheck, title: 'Secure Shopping', subtitle: 'Safe checkout' },
                { icon: Truck, title: 'Delivery', subtitle: 'Shipping available' },
              ].map(({ icon: Icon, title, subtitle }) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-2xl border p-4"
                  style={boxStyle}
                >
                  <Icon size={21} style={{ color: style.accent }} />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs" style={{ color: style.muted }}>{subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:pt-5">
            <p
              className="text-xs font-bold uppercase tracking-[0.3em]"
              style={{ color: style.accent }}
            >
              Carefully Selected
            </p>

            <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className="text-3xl font-semibold">
                {formatPrice(displayPrice)}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-lg line-through" style={{ color: style.muted }}>
                    {formatPrice(product.price)}
                  </span>
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{ backgroundColor: style.imageBackground, color: style.muted }}
                  >
                    {discountPercentage}% OFF
                  </span>
                </>
              )}
            </div>

            <div className="mt-8 border-t pt-7" style={{ borderColor: style.border }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">
                About This Product
              </h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-8" style={{ color: style.muted }}>
                {product.description || 'No description available.'}
              </p>
            </div>

            {Array.isArray(product.benefits) && product.benefits.length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Product Highlights
                </h2>
                <div className="mt-4 space-y-4">
                  {product.benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <span
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: style.imageBackground }}
                      >
                        <Check size={12} style={{ color: style.accent }} />
                      </span>
                      <p className="text-sm leading-6" style={{ color: style.muted }}>
                        {benefit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 rounded-2xl border p-5" style={boxStyle}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">
                  {Number(product.stock) > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
                <span className="text-xs" style={{ color: style.muted }}>
                  {Number(product.stock) > 0
                    ? `${product.stock} available`
                    : 'Currently unavailable'}
                </span>
              </div>
            </div>

            <div className="mt-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider" style={{ color: style.muted }}>
                Quantity
              </p>

              <div className="flex flex-wrap gap-4">
                <div
                  className="flex h-14 items-center rounded-full border px-2"
                  style={{ backgroundColor: style.controlBackground, borderColor: style.border }}
                >
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    disabled={quantity <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-30"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-10 text-center font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) =>
                      Math.min(Number(product.stock) || 1, value + 1)
                    )}
                    disabled={quantity >= Number(product.stock)}
                    className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-30"
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={Number(product.stock) < 1}
                  onClick={() => setAdded(true)}
                  className="flex h-14 min-w-[180px] flex-1 items-center justify-center gap-3 rounded-full font-semibold transition disabled:opacity-40"
                  style={buttonStyle}
                >
                  {added ? <CheckCircle2 size={19} /> : <ShoppingBag size={19} />}
                  {added ? 'Added to Cart' : 'Add to Cart'}
                </button>
              </div>
            </div>

            <p className="mt-6 text-xs leading-6" style={{ color: style.muted }}>
              Prices are displayed in USD. Final order details and payment are confirmed during checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProductDetails() {
  const { slug } = useParams()
  const { addToCart } = useCart()
  const { theme, publishedConfig } = useTheme()

  const [product, setProduct] = useState(null)
  const [selectedImage, setSelectedImage] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)

  useEffect(() => {
    let active = true

    async function fetchProduct() {
      setLoading(true)
      setError('')
      setQuantity(1)
      setAdded(false)

      const { data, error: fetchError } = await supabase
        .from('products')
        .select(`
          *,
          product_images (
            id,
            image_url,
            display_order
          )
        `)
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle()

      if (!active) return

      if (fetchError) {
        setError(fetchError.message)
        setLoading(false)
        return
      }

      if (!data) {
        setError('Product not found.')
        setLoading(false)
        return
      }

      const images = (data.product_images || []).sort(
        (a, b) => a.display_order - b.display_order
      )

      setProduct({ ...data, product_images: images })
      setSelectedImage(images[0]?.image_url || '')
      setLoading(false)
    }

    fetchProduct()

    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <LoaderCircle className="animate-spin" size={36} />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
        <ImageIcon size={50} />
        <h2 className="mt-6 text-2xl font-bold">Product not found</h2>
        <p className="mt-2">{error}</p>
        <Link to="/" className="mt-6 rounded-full bg-black px-7 py-3 font-semibold text-white">
          Back to Store
        </Link>
      </div>
    )
  }

  const style = getProductStyle(publishedConfig, product.id, theme)

  function handleAddToCart() {
    if (!product || Number(product.stock) < 1) return

    for (let index = 0; index < quantity; index++) {
      addToCart(product)
    }

    setAdded(true)
    window.setTimeout(() => setAdded(false), 2500)
  }

  return (
    <div style={{ backgroundColor: style.pageBackground, color: style.text }}>
      <div className="mx-auto max-w-7xl px-5 py-8 lg:py-12">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-sm" style={{ color: style.muted }}>
            <ArrowLeft size={17} /> Back to Store
          </Link>
          <span className="text-xs uppercase tracking-widest" style={{ color: style.muted }}>
            Product Collection
          </span>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <div
              className="relative aspect-square overflow-hidden rounded-[28px] border"
              style={{ backgroundColor: style.imageBackground, borderColor: style.border }}
            >
              {Number(product.sale_price) > 0 && Number(product.sale_price) < Number(product.price) && (
                <span
                  className="absolute left-5 top-5 z-10 rounded-full px-4 py-2 text-xs font-bold"
                  style={{ backgroundColor: style.buttonBackground, color: style.buttonText }}
                >
                  SAVE {Math.round(((Number(product.price) - Number(product.sale_price)) / Number(product.price)) * 100)}%
                </span>
              )}
              {selectedImage ? (
                <img src={selectedImage} alt={product.name} className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.04]" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ImageIcon size={75} style={{ color: style.accent }} />
                </div>
              )}
            </div>

            {product.product_images?.length > 1 && (
              <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {product.product_images.map((image) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedImage(image.image_url)}
                    className="aspect-square overflow-hidden rounded-2xl border-2"
                    style={{ borderColor: selectedImage === image.image_url ? style.accent : style.border }}
                  >
                    <img src={image.image_url} alt={product.name} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-7 grid grid-cols-2 gap-3">
              {[
                { Icon: ShieldCheck, title: 'Secure Shopping', detail: 'Safe checkout' },
                { Icon: Truck, title: 'Delivery', detail: 'Shipping available' },
              ].map(({ Icon, title, detail }) => (
                <div key={title} className="flex items-center gap-3 rounded-2xl border p-4" style={{ backgroundColor: style.cardBackground, borderColor: style.border }}>
                  <Icon size={21} style={{ color: style.accent }} />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs" style={{ color: style.muted }}>{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:pt-5">
            <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: style.accent }}>
              Carefully Selected
            </p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl xl:text-[46px]">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className="text-3xl font-semibold sm:text-4xl">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(product.sale_price > 0 && product.sale_price < product.price ? product.sale_price : product.price))}
              </span>
              {Number(product.sale_price) > 0 && Number(product.sale_price) < Number(product.price) && (
                <span className="text-lg line-through" style={{ color: style.muted }}>
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(product.price))}
                </span>
              )}
            </div>

            <div className="mt-8 border-t pt-7" style={{ borderColor: style.border }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">About This Product</h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-8" style={{ color: style.muted }}>
                {product.description || 'No description available.'}
              </p>
            </div>

            {Array.isArray(product.benefits) && product.benefits.length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm font-bold uppercase tracking-wider">Product Highlights</h2>
                <div className="mt-4 space-y-4">
                  {product.benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: style.imageBackground }}>
                        <Check size={12} style={{ color: style.accent }} />
                      </span>
                      <p className="text-sm leading-6" style={{ color: style.muted }}>{benefit}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 rounded-2xl border p-5" style={{ backgroundColor: style.cardBackground, borderColor: style.border }}>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <span className={`h-2 w-2 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
                <span className="text-xs" style={{ color: style.muted }}>
                  {product.stock > 0 ? `${product.stock} available` : 'Currently unavailable'}
                </span>
              </div>
            </div>

            <div className="mt-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider" style={{ color: style.muted }}>
                Quantity
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex h-14 items-center rounded-full border px-2" style={{ backgroundColor: style.controlBackground, borderColor: style.border }}>
                  <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-30">
                    <Minus size={16} />
                  </button>
                  <span className="w-10 text-center font-semibold">{quantity}</span>
                  <button type="button" onClick={() => setQuantity((value) => Math.min(Number(product.stock), value + 1))} disabled={quantity >= Number(product.stock)} className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-30">
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={product.stock < 1}
                  className="flex h-14 min-w-[180px] flex-1 items-center justify-center gap-3 rounded-full font-semibold tracking-wide transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ backgroundColor: style.buttonBackground, color: style.buttonText }}
                  onMouseEnter={(event) => {
                    event.currentTarget.style.backgroundColor = style.buttonHover
                    event.currentTarget.style.color = style.buttonHoverText
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = style.buttonBackground
                    event.currentTarget.style.color = style.buttonText
                  }}
                >
                  {added ? <><CheckCircle2 size={19} /> Added to Cart</> : <><ShoppingBag size={19} /> Add to Cart</>}
                </button>
              </div>
              {added && (
                <p className="mt-3 flex items-center gap-2 text-sm text-emerald-600">
                  <Check size={15} /> Product successfully added to your cart.
                </p>
              )}
            </div>

            <p className="mt-6 text-xs leading-6" style={{ color: style.muted }}>
              Prices are displayed in USD. Final order details and payment are confirmed during checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
