
import {
  CreditCard,
  LockKeyhole,
  LoaderCircle,
} from 'lucide-react'

export default function PayPalCardFields({
  showCardForm,
  sdkStatus,
  cardEligible,
  numberRef,
  expiryRef,
  cvvRef,
  busy,
  message,
  cartTotal,
  formatPrice,
  onContinue,
  onPayment,
  onRetry,
}) {
  return (
    <section className="checkout-panel rounded-3xl border p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <div className="checkout-icon-box flex size-11 items-center justify-center rounded-xl">
          <CreditCard size={23} />
        </div>

        <div>
          <h2 className="checkout-heading text-xl font-bold">
            Payment Method
          </h2>

          <p className="checkout-muted text-sm">
            Secure card payment only
          </p>
        </div>
      </div>

      {!showCardForm && (
        <div
          className="mt-6 rounded-2xl border-2 p-5"
          style={{
            borderColor: 'var(--store-accent, #B49A72)',
            backgroundColor: 'var(--checkout-input)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CreditCard
                size={24}
                style={{ color: 'var(--store-accent, #B49A72)' }}
              />

              <div>
                <p className="checkout-heading font-bold">
                  Debit / Credit Card
                </p>

                <p className="checkout-muted mt-1 text-xs">
                  Powered by PayPal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="rounded bg-white px-2 py-1 text-xs font-black text-blue-800">
                VISA
              </span>

              <span className="rounded bg-white px-2 py-1 text-xs font-black text-red-600">
                MC
              </span>
            </div>
          </div>

          <div className="checkout-muted checkout-divider mt-5 flex items-center gap-2 border-t pt-4 text-xs">
            <LockKeyhole size={15} />
            Card details are securely collected by PayPal.
          </div>
        </div>
      )}

      {showCardForm && (
        <div className="mt-6 space-y-5">
          {sdkStatus === 'loading' && (
            <div
              className="checkout-muted flex items-center gap-3 rounded-xl p-4 text-sm"
              style={{ backgroundColor: 'var(--checkout-input)' }}
            >
              <LoaderCircle size={19} className="animate-spin" />
              Connecting securely to PayPal...
            </div>
          )}

          {sdkStatus === 'ready' && (
            <>
              <div>
                <label className="checkout-heading mb-2 block text-sm font-semibold">
                  Card Number
                </label>

                <div
                  ref={numberRef}
                  className="checkout-paypal-field min-h-12 rounded-xl border px-3 py-2"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="checkout-heading mb-2 block text-sm font-semibold">
                    Expiration Date
                  </label>

                  <div
                    ref={expiryRef}
                    className="checkout-paypal-field min-h-12 rounded-xl border px-3 py-2"
                  />
                </div>

                <div>
                  <label className="checkout-heading mb-2 block text-sm font-semibold">
                    Security Code
                  </label>

                  <div
                    ref={cvvRef}
                    className="checkout-paypal-field min-h-12 rounded-xl border px-3 py-2"
                  />
                </div>
              </div>

              <div className="checkout-muted flex items-center gap-2 text-xs">
                <LockKeyhole size={15} />
                Your card information is handled by PayPal.
              </div>
            </>
          )}

          {sdkStatus === 'ineligible' && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
              Advanced Card Payments are not enabled or not available
              for this PayPal account. Contact PayPal to request
              eligibility.
            </div>
          )}
        </div>
      )}

      <p className="checkout-muted mt-4 text-xs leading-5">
        Card availability depends on your PayPal account eligibility.
      </p>

      {message && (
        <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          {message}
        </div>
      )}

      {!showCardForm && (
        <button
          type="button"
          onClick={onContinue}
          className="checkout-primary mt-6 flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 font-bold"
        >
          <LockKeyhole size={18} />
          Continue to Card Payment
        </button>
      )}

      {showCardForm && sdkStatus === 'ready' && cardEligible && (
        <button
          type="button"
          disabled={busy}
          onClick={onPayment}
          className="checkout-primary mt-6 flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 font-bold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <LockKeyhole size={18} />
              Pay Now {formatPrice(cartTotal)}
            </>
          )}
        </button>
      )}

      {showCardForm && sdkStatus === 'error' && (
        <button
          type="button"
          onClick={onRetry}
          className="checkout-primary mt-6 w-full rounded-full px-6 py-4 font-bold"
        >
          Try Connecting Again
        </button>
      )}
    </section>
  )
}
