
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react'

import { useCart } from '../context/CartContext.jsx'
import { supabase } from '../lib/supabase.js'

import OrderSummary from '../components/checkout/OrderSummary.jsx'
import PayPalCardFields from '../components/checkout/PayPalCardFields.jsx'

// PayPal SDK loader
let paypalSdkPromise = null
let paypalSdkMode = null

const loadPayPalSDK = (mode = 'sandbox') => {
  const selectedMode = mode === 'live' ? 'live' : 'sandbox'

  if (
    window.paypal?.createInstance &&
    paypalSdkMode === selectedMode
  ) {
    return Promise.resolve(window.paypal)
  }

  if (paypalSdkPromise && paypalSdkMode === selectedMode) {
    return paypalSdkPromise
  }

  // Remove an SDK script loaded for a different mode.
  if (paypalSdkMode && paypalSdkMode !== selectedMode) {
    document
      .querySelector('script[data-paypal-card-sdk="true"]')
      ?.remove()

    window.paypal = undefined
    paypalSdkPromise = null
  }

  paypalSdkMode = selectedMode

  paypalSdkPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[data-paypal-card-sdk="true"]'
    )

    if (existing) {
      existing.addEventListener(
        'load',
        () => {
          if (window.paypal?.createInstance) {
            resolve(window.paypal)
          } else {
            reject(
              new Error('PayPal SDK did not initialize correctly.')
            )
          }
        },
        { once: true }
      )

      existing.addEventListener(
        'error',
        () => reject(new Error('PayPal SDK could not load.')),
        { once: true }
      )

      return
    }

    const script = document.createElement('script')

    script.src =
      selectedMode === 'live'
        ? 'https://www.paypal.com/web-sdk/v6/core'
        : 'https://sandbox.paypal.com/web-sdk/v6/core'

    script.async = true
    script.dataset.paypalCardSdk = 'true'

    script.onload = () => {
      if (window.paypal?.createInstance) {
        resolve(window.paypal)
      } else {
        reject(
          new Error('PayPal SDK did not initialize correctly.')
        )
      }
    }

    script.onerror = () => {
      reject(new Error('Unable to load PayPal SDK.'))
    }

    document.head.appendChild(script)
  }).catch((error) => {
    paypalSdkPromise = null
    throw error
  })

  return paypalSdkPromise
}

const checkoutStyles = `
  .checkout-theme {
    --checkout-bg: var(--store-background, #F7F3EA);
    --checkout-text: var(--store-text, #29251F);
    --checkout-muted: var(--store-cart-muted, #776C5D);
    --checkout-card: var(--store-cart-card, #FFFFFF);
    --checkout-border: var(--store-cart-border, #E7E0D4);
    --checkout-input: var(--store-cart-control-background, #F7F3EA);
    --checkout-button: var(--store-button-background, #29251F);
    --checkout-button-text: var(--store-button-text, #FFFFFF);
    --checkout-button-hover: var(--store-button-hover-background, #B49A72);
    --checkout-button-hover-text: var(--store-button-hover-text, #FFFFFF);

    background-color: var(--checkout-bg);
    color: var(--checkout-text);
    transition: background-color 0.25s ease, color 0.25s ease;
  }

  .checkout-theme .checkout-panel {
    background-color: var(--checkout-card);
    border-color: var(--checkout-border);
    color: var(--checkout-text);
  }

  .checkout-theme .checkout-heading {
    color: var(--checkout-text);
  }

  .checkout-theme .checkout-muted {
    color: var(--checkout-muted);
  }

  .checkout-theme .checkout-input {
    background-color: var(--checkout-input);
    color: var(--checkout-text);
    border-color: var(--checkout-border);
  }

  .checkout-theme .checkout-input::placeholder {
    color: var(--checkout-muted);
    opacity: 0.75;
  }

  .checkout-theme .checkout-input:focus {
    border-color: var(--store-accent, #B49A72);
    box-shadow: 0 0 0 2px color-mix(
      in srgb,
      var(--store-accent, #B49A72) 20%,
      transparent
    );
  }

  .checkout-theme .checkout-primary {
    background-color: var(--checkout-button);
    color: var(--checkout-button-text);
    transition: background-color 0.2s ease, opacity 0.2s ease;
  }

  .checkout-theme .checkout-primary:hover:not(:disabled) {
    background-color: var(--checkout-button-hover);
    color: var(--checkout-button-hover-text);
  }

  .checkout-theme .checkout-paypal-field {
    background-color: var(--checkout-input);
    border-color: var(--checkout-border);
  }

  .checkout-theme .checkout-back-link {
    color: var(--checkout-muted);
  }

  .checkout-theme .checkout-back-link:hover {
    color: var(--store-accent, #B49A72);
  }

  .checkout-theme .checkout-icon-box {
    background-color: var(--checkout-input);
    color: var(--store-accent, #B49A72);
  }

  .checkout-theme .checkout-divider {
    border-color: var(--checkout-border);
  }
`

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart()

  const formRef = useRef(null)
  const sessionRef = useRef(null)

  const numberRef = useRef(null)
  const expiryRef = useRef(null)
  const cvvRef = useRef(null)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
  })

  const [showCardForm, setShowCardForm] = useState(false)
  const [sdkStatus, setSdkStatus] = useState('idle')
  const [cardEligible, setCardEligible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [successOrder, setSuccessOrder] = useState(null)

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(price) || 0)

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }))
  }

  // Initialize PayPal Card Fields
  useEffect(() => {
    if (!showCardForm || sessionRef.current) return

    let cancelled = false

    const initializeCardFields = async () => {
      try {
        setSdkStatus('loading')
        setMessage('')

        const { data: tokenData, error: tokenError } =
          await supabase.functions.invoke('paypal-client-token', {
            body: {},
          })

        if (tokenError) throw tokenError

        if (!tokenData?.clientToken) {
          throw new Error(
            tokenData?.error ||
              'PayPal client token was not received.'
          )
        }

        // Prefer the mode returned by the backend admin settings.
        const paypalMode =
          tokenData.mode ||
          import.meta.env.VITE_PAYPAL_MODE ||
          'sandbox'

        const paypal = await loadPayPalSDK(paypalMode)

        if (cancelled) return

        const sdk = await paypal.createInstance({
          clientToken: tokenData.clientToken,
          components: ['card-fields'],
          pageType: 'checkout',
        })

        const methods = await sdk.findEligibleMethods({
          currencyCode: 'USD',
        })

        if (cancelled) return

        if (!methods.isEligible('advanced_cards')) {
          setCardEligible(false)
          setSdkStatus('ineligible')
          return
        }

        const session =
          sdk.createCardFieldsOneTimePaymentSession()

        const numberField = session.createCardFieldsComponent({
          type: 'number',
          placeholder: 'Card number',
        })

        const expiryField = session.createCardFieldsComponent({
          type: 'expiry',
          placeholder: 'MM / YY',
        })

        const cvvField = session.createCardFieldsComponent({
          type: 'cvv',
          placeholder: 'CVV',
        })

        if (
          !numberRef.current ||
          !expiryRef.current ||
          !cvvRef.current
        ) {
          throw new Error(
            'Card field containers are unavailable.'
          )
        }

        numberRef.current.replaceChildren(numberField)
        expiryRef.current.replaceChildren(expiryField)
        cvvRef.current.replaceChildren(cvvField)

        sessionRef.current = session

        setCardEligible(true)
        setSdkStatus('ready')
      } catch (error) {
        console.error('PayPal initialization error:', error)

        if (!cancelled) {
          setSdkStatus('error')
          setMessage(
            error.message ||
              'Could not initialize PayPal card payment.'
          )
        }
      }
    }

    initializeCardFields()

    return () => {
      cancelled = true
    }
  }, [showCardForm])

  const handleContinue = () => {
    if (!formRef.current?.reportValidity()) return

    setMessage('')
    setShowCardForm(true)
  }

  // Process card payment
  const handlePayment = async () => {
    if (!formRef.current?.reportValidity()) return

    if (!sessionRef.current) {
      setMessage('PayPal card fields are not ready yet.')
      return
    }

    try {
      setBusy(true)
      setMessage('Creating your secure payment...')

      const { data: orderData, error: orderError } =
        await supabase.functions.invoke('paypal-create-order', {
          body: {
            ...form,
            items: cart.map((item) => ({
              product_id: item.id,
              quantity: item.quantity,
            })),
          },
        })

      if (orderError) throw orderError

      if (!orderData?.id) {
        throw new Error(
          orderData?.error ||
            'PayPal could not create the order.'
        )
      }

      setMessage('Submitting card payment securely...')

      const result = await sessionRef.current.submit(
        orderData.id,
        {
          billingAddress: {
            postalCode: form.postalCode,
          },
        }
      )

      if (result.state === 'canceled') {
        setMessage(
          'Payment authentication was cancelled. Please try again.'
        )
        return
      }

      if (result.state === 'failed') {
        throw new Error(
          result.data?.message ||
            'Card payment failed. Please check your card details.'
        )
      }

      if (result.state !== 'succeeded') {
        throw new Error(
          'Payment is not yet confirmed. Please contact support before retrying.'
        )
      }

      const paypalOrderID = result.data?.orderId

      if (!paypalOrderID) {
        throw new Error(
          'PayPal did not return a payment order ID.'
        )
      }

      setMessage('Confirming payment...')

      const { data: captureData, error: captureError } =
        await supabase.functions.invoke(
          'paypal-capture-order',
          {
            body: {
              orderID: paypalOrderID,
            },
          }
        )

      if (captureError) throw captureError

      if (!captureData?.success) {
        throw new Error(
          captureData?.error ||
            'Payment capture could not be confirmed.'
        )
      }

      const orderNumber =
        captureData.order?.order_number ||
        captureData.orderNumber ||
        'Confirmed'

      setSuccessOrder(orderNumber)
      clearCart()
      setMessage('')
    } catch (error) {
      console.error('PayPal payment error:', error)

      setMessage(
        error.message ||
          'Payment could not be completed. Please try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  const handleRetry = () => {
    sessionRef.current = null
    setCardEligible(false)
    setSdkStatus('idle')
    setShowCardForm(false)

    setTimeout(() => {
      setShowCardForm(true)
    }, 0)
  }

  const fields = [
    {
      name: 'name',
      label: 'Full Name',
      placeholder: 'Enter your full name',
      type: 'text',
      autoComplete: 'name',
    },
    {
      name: 'email',
      label: 'Email Address',
      placeholder: 'Enter your email',
      type: 'email',
      autoComplete: 'email',
    },
    {
      name: 'phone',
      label: 'Phone Number',
      placeholder: 'Enter your phone number',
      type: 'tel',
      autoComplete: 'tel',
    },
    {
      name: 'address',
      label: 'Street Address',
      placeholder: 'House number and street name',
      type: 'text',
      autoComplete: 'street-address',
    },
    {
      name: 'city',
      label: 'City',
      placeholder: 'Enter city',
      type: 'text',
      autoComplete: 'address-level2',
    },
    {
      name: 'state',
      label: 'State',
      placeholder: 'Enter state',
      type: 'text',
      autoComplete: 'address-level1',
    },
    {
      name: 'postalCode',
      label: 'ZIP / Postal Code',
      placeholder: 'Enter ZIP code',
      type: 'text',
      autoComplete: 'postal-code',
    },
    {
      name: 'country',
      label: 'Country',
      placeholder: 'Enter country',
      type: 'text',
      autoComplete: 'country-name',
    },
  ]

  const ThemeStyles = () => <style>{checkoutStyles}</style>

  // Payment success screen
  if (successOrder) {
    return (
      <div className="checkout-theme flex min-h-[75vh] flex-col items-center justify-center px-4">
        <ThemeStyles />

        <CheckCircle2
          size={65}
          className="mb-5 text-green-600"
        />

        <h1 className="checkout-heading text-3xl font-bold">
          Payment Successful!
        </h1>

        <p className="checkout-muted mt-3 text-center">
          Your payment has been received and your order is confirmed.
        </p>

        <p className="checkout-heading mt-4 font-bold">
          Order: {successOrder}
        </p>

        <Link
          to="/"
          className="checkout-primary mt-7 rounded-full px-8 py-3 font-bold"
        >
          Continue Shopping
        </Link>
      </div>
    )
  }

  // Empty cart screen
  if (!cart.length) {
    return (
      <div className="checkout-theme flex min-h-[75vh] flex-col items-center justify-center px-4">
        <ThemeStyles />

        <ShoppingBag
          size={55}
          className="mb-5"
          style={{ color: 'var(--store-accent, #B49A72)' }}
        />

        <h1 className="checkout-heading text-2xl font-bold">
          Your Cart is Empty
        </h1>

        <Link
          to="/"
          className="checkout-primary mt-6 rounded-full px-7 py-3 font-semibold"
        >
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="checkout-theme min-h-screen px-4 py-12 sm:px-6">
      <ThemeStyles />

      <div className="mx-auto max-w-6xl">
        <Link
          to="/cart"
          className="checkout-back-link mb-8 inline-flex items-center gap-2 text-sm font-medium"
        >
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <div className="mb-10">
          <p
            className="text-xs font-bold uppercase tracking-[0.25em]"
            style={{ color: 'var(--store-accent, #B49A72)' }}
          >
            Secure Checkout
          </p>

          <h1 className="checkout-heading mt-2 text-3xl font-bold sm:text-4xl">
            Complete Your Order
          </h1>

          <p className="checkout-muted mt-2 text-sm">
            Enter your details and pay securely by card.
          </p>
        </div>

        <form
          ref={formRef}
          onSubmit={(e) => e.preventDefault()}
          className="grid items-start gap-8 lg:grid-cols-5"
        >
          <div className="space-y-8 lg:col-span-3">

            {/* Customer Information */}
            <section className="checkout-panel rounded-3xl border p-6 sm:p-8">
              <h2 className="checkout-heading text-xl font-bold">
                Customer Information
              </h2>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {fields.map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.name === 'address'
                        ? 'sm:col-span-2'
                        : ''
                    }
                  >
                    <label
                      htmlFor={field.name}
                      className="checkout-heading mb-2 block text-sm font-semibold"
                    >
                      {field.label}
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      autoComplete={field.autoComplete}
                      required
                      disabled={busy}
                      className="checkout-input w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Payment Method */}
            <PayPalCardFields
              showCardForm={showCardForm}
              sdkStatus={sdkStatus}
              cardEligible={cardEligible}
              numberRef={numberRef}
              expiryRef={expiryRef}
              cvvRef={cvvRef}
              busy={busy}
              message={message}
              cartTotal={cartTotal}
              formatPrice={formatPrice}
              onContinue={handleContinue}
              onPayment={handlePayment}
              onRetry={handleRetry}
            />

          </div>

          {/* Order Summary */}
          <OrderSummary
            cart={cart}
            cartTotal={cartTotal}
            formatPrice={formatPrice}
          />

        </form>
      </div>
    </div>
  )
}
