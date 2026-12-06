
import { ShieldCheck } from 'lucide-react'

export default function OrderSummary({ cart, cartTotal, formatPrice }) {
  return (
    <aside className="checkout-panel rounded-3xl border p-6 lg:col-span-2">
      <h2 className="checkout-heading text-xl font-bold">
        Order Summary
      </h2>

      <div className="mt-6 space-y-5">
        {cart.map((item) => (
          <div key={item.id} className="flex gap-4">
            <div
              className="size-16 shrink-0 overflow-hidden rounded-xl"
              style={{ backgroundColor: 'var(--checkout-input)' }}
            >
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="size-full object-cover"
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="checkout-heading font-semibold">
                {item.name}
              </p>

              <p className="checkout-muted mt-1 text-xs">
                Quantity: {item.quantity}
              </p>
            </div>

            <p className="checkout-heading font-bold">
              {formatPrice(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="checkout-divider mt-7 space-y-4 border-t pt-6">
        <div className="checkout-muted flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>

        <div className="checkout-muted flex justify-between text-sm">
          <span>Shipping</span>
          <span>Calculated at checkout</span>
        </div>

        <div className="checkout-divider flex justify-between border-t pt-5">
          <span className="checkout-heading font-bold">
            Total
          </span>

          <span className="checkout-heading text-2xl font-extrabold">
            {formatPrice(cartTotal)}
          </span>
        </div>
      </div>

      <div className="checkout-muted mt-6 flex items-center gap-3 text-xs">
        <ShieldCheck
          size={20}
          className="shrink-0"
          style={{ color: 'var(--store-accent, #B49A72)' }}
        />
        Secure checkout protected by PayPal
      </div>
    </aside>
  )
}
