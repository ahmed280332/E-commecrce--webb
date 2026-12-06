
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ShoppingBag,
  ShoppingCart,
  Package,
  Truck,
  ShieldCheck,
  Headphones,
  Sparkles,
  LoaderCircle,
  RefreshCw,
  CheckCircle2,
  Star,
  ChevronDown,
  Quote,
} from 'lucide-react'

import { supabase } from '../lib/supabase.js'
import { useCart } from '../context/CartContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

const bannerImage =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=85'

const defaultBanner = {
  hero_image_url: bannerImage,
  hero_title: 'Find What You Truly Love.',
  hero_description:
    'Explore a carefully selected collection of products designed to bring quality, style and value into your everyday life.',
  hero_button_text: 'Explore Collection',
}

const benefits = [
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Your order delivered safely to your doorstep.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Products',
    description: 'Carefully selected products you can trust.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description: 'We are here whenever you need assistance.',
  },
]

const defaultReviews = [
  {
    id: 'demo-1',
    name: 'Emily Johnson',
    location: 'New York, USA',
    rating: 5,
    review:
      'Absolutely love the shopping experience. The product quality was impressive, and everything looked exactly as expected.',
    initials: 'EJ',
    visible: true,
  },
  {
    id: 'demo-2',
    name: 'Michael Anderson',
    location: 'California, USA',
    rating: 5,
    review:
      'A smooth and simple shopping experience. The website is easy to navigate, and the overall presentation feels premium.',
    initials: 'MA',
    visible: true,
  },
  {
    id: 'demo-3',
    name: 'Sophia Williams',
    location: 'Texas, USA',
    rating: 5,
    review:
      'Beautiful collection and a really clean shopping experience. I appreciate the attention to detail throughout the store.',
    initials: 'SW',
    visible: true,
  },
  {
    id: 'demo-4',
    name: 'James Wilson',
    location: 'Florida, USA',
    rating: 5,
    review:
      'Great experience from browsing to checkout. The product details were clear, and the store feels professional.',
    initials: 'JW',
    visible: true,
  },
]

const defaultFaqs = [
  {
    id: 'faq-1',
    question: 'How can I place an order?',
    answer:
      'Browse our collection, select your preferred product, add it to your cart, and proceed to checkout. Enter your delivery details to complete your order.',
    visible: true,
  },
  {
    id: 'faq-2',
    question: 'Which payment methods are accepted?',
    answer:
      'Our checkout is designed for secure debit and credit card payments through PayPal. Available payment options may depend on your location and PayPal eligibility.',
    visible: true,
  },
  {
    id: 'faq-3',
    question: 'How long does delivery take?',
    answer:
      'Delivery times depend on your shipping destination and the selected delivery service. Your order details will provide the relevant shipping information.',
    visible: true,
  },
  {
    id: 'faq-4',
    question: 'Can I cancel my order?',
    answer:
      'Contact our customer support as soon as possible if you need to cancel. Cancellation depends on whether your order has already been processed or shipped.',
    visible: true,
  },
  {
    id: 'faq-5',
    question: 'How can I contact customer support?',
    answer:
      'You can contact our support team through the contact information provided on our website. Include your order number whenever you need help with an order.',
    visible: true,
  },
  {
    id: 'faq-6',
    question: 'Are the products shown on the website available?',
    answer:
      'Product availability is displayed on each product page. Items marked out of stock cannot currently be added to your cart.',
    visible: true,
  },
]

const formatPrice = (price) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(price || 0))

function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [banner, setBanner] = useState(defaultBanner)

  const { addToCart, cart } = useCart()
  const { publishedConfig } = useTheme()

  const publishedReviews = Array.isArray(publishedConfig?.testimonials)
    ? publishedConfig.testimonials
    : defaultReviews

  const publishedFaqs = Array.isArray(publishedConfig?.faqs)
    ? publishedConfig.faqs
    : defaultFaqs

  const customerReviews = publishedReviews
    .filter((item) => item.visible !== false)
    .map((item, index) => ({
      ...item,
      id: item.id || `review-${index}`,
      review: item.review || item.text || '',
      location: item.location || '',
      initials:
        item.initials ||
        (item.name || 'Customer')
          .split(' ')
          .map((word) => word[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
      rating: Math.max(0, Math.min(5, Number(item.rating || 5))),
    }))
    .filter((item) => item.name?.trim() && item.review?.trim())

  const faqs = publishedFaqs.filter(
    (item) =>
      item.visible !== false &&
      item.question?.trim() &&
      item.answer?.trim()
  )

  const averageRating = customerReviews.length
    ? (
        customerReviews.reduce((sum, item) => sum + item.rating, 0) /
        customerReviews.length
      ).toFixed(1)
    : '0.0'

  useEffect(() => {
    fetchProducts()
    fetchBanner()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const [productsResult, categoriesResult] = await Promise.all([
        supabase
          .from('products')
          .select(`
            id,
            name,
            slug,
            description,
            price,
            sale_price,
            stock,
            benefits,
            product_images (
              id,
              image_url,
              display_order
            )
          `)
          .eq('is_active', true)
          .order('created_at', { ascending: false }),

        supabase
          .from('categories')
          .select('id, name, slug')
          .eq('is_active', true)
          .order('name'),
      ])

      if (productsResult.error) throw productsResult.error
      if (categoriesResult.error) throw categoriesResult.error

      const formattedProducts = (productsResult.data || []).map(
        (product) => ({
          ...product,
          product_images: (product.product_images || []).sort(
            (a, b) => a.display_order - b.display_order
          ),
        })
      )

      setProducts(formattedProducts)
      setCategories(categoriesResult.data || [])
    } catch (err) {
      console.error('Home page error:', err)
      setError('Something went wrong while loading products.')
    } finally {
      setLoading(false)
    }
  }

  const fetchBanner = async () => {
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .select(
          'hero_image_url, hero_title, hero_description, hero_button_text'
        )
        .limit(1)
        .maybeSingle()

      if (error) throw error

      if (data) {
        setBanner({
          hero_image_url: data.hero_image_url || defaultBanner.hero_image_url,
          hero_title: data.hero_title || defaultBanner.hero_title,
          hero_description:
            data.hero_description || defaultBanner.hero_description,
          hero_button_text:
            data.hero_button_text || defaultBanner.hero_button_text,
        })
      }
    } catch (err) {
      console.error('Banner settings error:', err)
    }
  }

  const getProductImage = (product) =>
    product.product_images?.[0]?.image_url ||
    'https://placehold.co/800x800/F0EBE1/776C5D?text=Product'

  const getProductPrice = (product) =>
    product.sale_price && Number(product.sale_price) > 0
      ? product.sale_price
      : product.price

  const hasDiscount = (product) =>
    Number(product.sale_price) > 0 &&
    Number(product.sale_price) < Number(product.price)

  const getCartQuantity = (productId) =>
    cart.find((item) => item.id === productId)?.quantity || 0

  const handleAddToCart = (product) => {
    if (Number(product.stock) <= 0) return
    if (getCartQuantity(product.id) >= Number(product.stock)) return

    addToCart(product)
  }

  const AddToCartButton = ({ product, featured = false }) => {
    const quantity = getCartQuantity(product.id)
    const outOfStock = Number(product.stock) <= 0
    const limitReached = quantity >= Number(product.stock)

    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          handleAddToCart(product)
        }}
        disabled={outOfStock || limitReached}
        className={`home-primary-button inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          featured ? 'mt-4 w-fit' : 'mt-5 w-full'
        }`}
      >
        <ShoppingCart size={17} />

        {outOfStock
          ? 'Out of Stock'
          : limitReached
            ? `Added (${quantity})`
            : quantity > 0
              ? `Add More (${quantity})`
              : 'Add to Cart'}
      </button>
    )
  }

  const ProductCard = ({ product }) => (
    <div className="home-card group overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="home-soft relative aspect-[4/4.5] overflow-hidden">
          <img
            src={getProductImage(product)}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />

          {hasDiscount(product) && (
            <span className="home-primary-button absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold">
              SALE
            </span>
          )}

          {Number(product.stock) <= 0 && (
            <span className="absolute bottom-4 left-4 rounded-full bg-black/75 px-3 py-1.5 text-xs font-medium text-white">
              Out of Stock
            </span>
          )}

          <div className="home-surface absolute bottom-4 right-4 flex h-10 w-10 translate-y-3 items-center justify-center rounded-full opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowRight size={18} />
          </div>
        </div>

        <div className="px-5 pt-5">
          <h3 className="line-clamp-1 text-base font-semibold">
            {product.name}
          </h3>

          {product.description && (
            <p className="home-muted mt-2 line-clamp-2 text-sm leading-6">
              {product.description}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold">
                {formatPrice(getProductPrice(product))}
              </p>

              {hasDiscount(product) && (
                <p className="home-muted mt-1 text-xs line-through">
                  {formatPrice(product.price)}
                </p>
              )}
            </div>

            <span className="home-muted text-xs font-medium">
              {Number(product.stock) > 0 ? 'In Stock' : 'Unavailable'}
            </span>
          </div>
        </div>
      </Link>

      <div className="px-5 pb-5">
        <AddToCartButton product={product} />
      </div>
    </div>
  )

  if (loading) {
    return (
      <div
        className="flex min-h-[65vh] items-center justify-center"
        style={{
          backgroundColor: 'var(--store-background)',
          color: 'var(--store-text)',
        }}
      >
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin"
            style={{ color: 'var(--store-accent)' }}
          />
          <p className="home-muted mt-4 text-sm">
            Preparing your experience...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className="flex min-h-[65vh] items-center justify-center px-5"
        style={{
          backgroundColor: 'var(--store-background)',
          color: 'var(--store-text)',
        }}
      >
        <div className="max-w-md text-center">
          <Package
            size={42}
            className="mx-auto"
            style={{ color: 'var(--store-accent)' }}
          />

          <h2 className="mt-5 text-2xl font-semibold">
            Unable to load products
          </h2>

          <p className="home-muted mt-2 text-sm">{error}</p>

          <button
            onClick={fetchProducts}
            className="home-primary-button mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <main
      className="home-theme overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: 'var(--store-background)',
        color: 'var(--store-text)',
        '--home-muted':
          'color-mix(in srgb, var(--store-text) 62%, var(--store-background))',
        '--home-surface':
          'color-mix(in srgb, var(--store-background) 94%, var(--store-text))',
        '--home-soft':
          'color-mix(in srgb, var(--store-background) 88%, var(--store-text))',
        '--home-border':
          'color-mix(in srgb, var(--store-text) 16%, var(--store-background))',
      }}
    >
      <style>{`
        .home-theme {
          background-color: var(--store-background);
          color: var(--store-text);
        }

        .home-theme .home-card,
        .home-theme .home-surface {
          background-color: var(--home-surface);
          color: var(--store-text);
          border-color: var(--home-border);
        }

        .home-theme .home-soft {
          background-color: var(--home-soft);
        }

        .home-theme .home-muted {
          color: var(--home-muted);
        }

        .home-theme .home-primary-button {
          background-color: var(--store-accent);
          color: var(--store-background);
        }

        .home-theme .home-primary-button:hover {
          filter: brightness(0.92);
        }

        .home-theme .home-accent {
          color: var(--store-accent);
        }

        .home-theme .home-border {
          border-color: var(--home-border);
        }

        .home-theme .home-text {
          color: var(--store-text);
        }

        .home-theme .home-promo {
          background-color: var(--home-soft);
        }

        .home-theme .home-icon-box {
          background-color: var(--home-surface);
          border-color: var(--home-border);
          color: var(--store-accent);
        }

        .home-theme .home-faq {
          background-color: var(--home-surface);
          border-color: var(--home-border);
        }

        .home-theme .home-faq[open] {
          border-color: var(--store-accent);
        }

        .home-theme .home-review {
          background-color: var(--home-surface);
          border-color: var(--home-border);
        }

        .home-theme .home-review-footer {
          border-color: var(--home-border);
        }

        .home-theme .home-category {
          background-color: var(--home-surface);
          color: var(--store-text);
          border-color: var(--home-border);
        }

        .home-theme .home-category:hover {
          border-color: var(--store-accent);
          background-color: var(--home-soft);
        }

        .home-theme .home-rating {
          background-color: var(--home-surface);
          border-color: var(--home-border);
        }

        .home-theme .home-promo-circle {
          border-color: color-mix(in srgb, var(--store-accent) 35%, transparent);
        }
      `}</style>

      {/* HERO */}
      <section className="relative min-h-[570px] overflow-hidden sm:min-h-[650px]">
        <img
          src={banner.hero_image_url}
          alt="Discover our collection"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />

        <div className="relative mx-auto flex min-h-[570px] max-w-7xl items-center px-5 py-20 sm:min-h-[650px] sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-medium tracking-widest text-white backdrop-blur-md">
              <Sparkles size={14} />
              DISCOVER SOMETHING SPECIAL
            </div>

            <h1 className="whitespace-pre-line text-4xl font-semibold leading-[1.15] tracking-tight text-white sm:text-6xl lg:text-7xl">
              {banner.hero_title}
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
              {banner.hero_description}
            </p>

            <a
              href="#shop"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-[#29251F] transition-all duration-300 hover:-translate-y-1 hover:bg-[#E7DCC8]"
            >
              {banner.hero_button_text}
              <ArrowRight size={18} />
            </a>
          </div>
        </div>

        <div
          className="absolute bottom-0 left-0 h-1 w-full"
          style={{
            background: `linear-gradient(to right, transparent, var(--store-accent), transparent)`,
          }}
        />
      </section>

      {/* TRUST BENEFITS */}
      <section className="home-soft home-border border-b">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-7 px-5 py-10 sm:grid-cols-3 sm:px-8 lg:px-12">
          {benefits.map((item) => {
            const Icon = item.icon

            return (
              <div key={item.title} className="flex items-center gap-4">
                <div className="home-icon-box flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border">
                  <Icon size={21} strokeWidth={1.7} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="home-muted mt-1 text-xs leading-5">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 lg:px-12">
          <div className="text-center">
            <p className="home-accent text-xs font-semibold tracking-[0.25em]">
              BROWSE BY CATEGORY
            </p>

            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Explore Categories
            </h2>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <a
                key={category.id}
                href="#shop"
                className="home-category rounded-full border px-5 py-2.5 text-sm font-medium transition-all"
              >
                {category.name}
              </a>
            ))}
          </div>
        </section>
      )}

      {/* PRODUCTS / SHOP */}
      <section
        id="shop"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-12"
      >
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="home-accent text-xs font-semibold tracking-[0.25em]">
              OUR COLLECTION
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {products.length === 0
                ? 'Coming Soon'
                : products.length === 1
                  ? 'Featured Product'
                  : 'Discover Our Products'}
            </h2>

            <p className="home-muted mt-3 text-sm">
              {products.length === 0
                ? 'Something special is on its way.'
                : 'Thoughtfully selected products, just for you.'}
            </p>
          </div>

          {products.length > 1 && (
            <span className="home-muted text-sm">
              {products.length} products available
            </span>
          )}
        </div>

        {products.length === 0 && (
          <div className="home-soft home-border rounded-3xl border border-dashed px-6 py-20 text-center">
            <div className="home-icon-box mx-auto flex h-16 w-16 items-center justify-center rounded-2xl">
              <ShoppingBag size={28} />
            </div>

            <h3 className="mt-6 text-xl font-semibold">
              Our collection is on its way
            </h3>

            <p className="home-muted mx-auto mt-3 max-w-md text-sm leading-6">
              We are preparing something special. Check back soon to discover
              our latest collection.
            </p>
          </div>
        )}

        {products.length === 1 && (
          <div className="home-card grid overflow-hidden rounded-3xl border lg:grid-cols-2">
            <div className="home-soft relative min-h-[350px] overflow-hidden sm:min-h-[500px]">
              <img
                src={getProductImage(products[0])}
                alt={products[0].name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />

              {hasDiscount(products[0]) && (
                <span className="home-primary-button absolute left-6 top-6 rounded-full px-4 py-2 text-xs font-semibold">
                  SPECIAL OFFER
                </span>
              )}
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-12 lg:p-14">
              <p className="home-accent text-xs font-semibold tracking-[0.2em]">
                FEATURED COLLECTION
              </p>

              <h3 className="mt-5 text-3xl font-semibold leading-tight sm:text-4xl">
                {products[0].name}
              </h3>

              {products[0].description && (
                <p className="home-muted mt-5 text-sm leading-7">
                  {products[0].description}
                </p>
              )}

              {Array.isArray(products[0].benefits) &&
                products[0].benefits.length > 0 && (
                  <div className="mt-7 space-y-3">
                    {products[0].benefits.map((benefit, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 text-sm"
                      >
                        <CheckCircle2
                          size={17}
                          className="home-accent shrink-0"
                        />

                        {typeof benefit === 'string'
                          ? benefit
                          : benefit.title || benefit.name || ''}
                      </div>
                    ))}
                  </div>
                )}

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-semibold">
                  {formatPrice(getProductPrice(products[0]))}
                </span>

                {hasDiscount(products[0]) && (
                  <span className="home-muted text-sm line-through">
                    {formatPrice(products[0].price)}
                  </span>
                )}
              </div>

              <p className="home-muted mt-3 text-xs">
                {Number(products[0].stock) > 0
                  ? `${products[0].stock} items available`
                  : 'Currently out of stock'}
              </p>

              <AddToCartButton product={products[0]} featured />

              <Link
                to={`/product/${products[0].slug}`}
                className="home-muted mt-4 inline-flex w-fit items-center gap-3 text-sm font-semibold transition"
              >
                View Product Details
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        )}

        {products.length > 1 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* CUSTOMER REVIEWS */}
      {customerReviews.length > 0 && (
        <section className="home-soft home-border border-y py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-2xl text-center">
              <p className="home-accent text-xs font-semibold tracking-[0.25em]">
                CUSTOMER FEEDBACK
              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                What People Are Saying
              </h2>

              <p className="home-muted mt-4 text-sm leading-7">
                Discover what customers appreciate about their shopping
                experience.
              </p>

              <div className="home-rating mt-7 inline-flex items-center gap-3 rounded-full border px-5 py-3">
                <div className="home-accent flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={16} fill="currentColor" />
                  ))}
                </div>

                <span className="text-sm font-semibold">
                  {averageRating} / 5.0
                </span>

                <span className="home-muted text-xs">
                  {customerReviews.length} testimonials
                </span>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {customerReviews.map((review) => (
                <div
                  key={review.id}
                  className="home-review flex flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5"
                >
                  <Quote size={27} className="home-accent" />

                  <div className="home-accent mt-5 flex items-center gap-1">
                    {Array.from(
                      { length: review.rating },
                      (_, index) => (
                        <Star
                          key={index}
                          size={14}
                          fill="currentColor"
                        />
                      )
                    )}
                  </div>

                  <p className="home-muted mt-5 flex-1 text-sm leading-7">
                    "{review.review}"
                  </p>

                  <div className="home-review-footer mt-7 flex items-center gap-3 border-t pt-5">
                    <div className="home-soft flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold">
                      {review.initials}
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">
                        {review.name}
                      </h3>

                      {review.location && (
                        <p className="home-muted mt-1 text-xs">
                          {review.location}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section
          id="faq"
          className="mx-auto max-w-4xl scroll-mt-24 px-5 py-20 sm:px-8"
        >
          <div className="text-center">
            <p className="home-accent text-xs font-semibold tracking-[0.25em]">
              NEED HELP?
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Frequently Asked Questions
            </h2>

            <p className="home-muted mt-4 text-sm leading-7">
              Everything you need to know about shopping with us.
            </p>
          </div>

          <div className="mt-12 space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.id}
                className="home-faq group rounded-2xl border px-5 py-5 transition-colors"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{faq.question}</span>

                  <ChevronDown
                    size={19}
                    className="home-accent shrink-0 transition-transform duration-300 group-open:rotate-180"
                  />
                </summary>

                <p className="home-muted mt-4 border-t pt-4 text-sm leading-7">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* BOTTOM PROMO */}
      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="home-promo relative mx-auto max-w-7xl overflow-hidden rounded-3xl px-7 py-14 sm:px-12 sm:py-16 lg:px-16">
          <div className="home-promo-circle absolute -right-20 -top-32 h-80 w-80 rounded-full border" />
          <div className="home-promo-circle absolute -right-5 -top-20 h-60 w-60 rounded-full border" />

          <div className="relative z-10 max-w-2xl">
            <p className="home-accent text-xs font-semibold tracking-[0.25em]">
              A BETTER SHOPPING EXPERIENCE
            </p>

            <h2 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              Good Things Are Worth Discovering.
            </h2>

            <p className="home-muted mt-4 max-w-lg text-sm leading-7">
              Explore our collection and find products that fit your style
              and everyday needs.
            </p>

            <a
              href="#shop"
              className="home-primary-button mt-8 inline-flex items-center gap-3 rounded-full px-7 py-4 text-sm font-semibold transition-all hover:-translate-y-1"
            >
              Explore Now
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home
