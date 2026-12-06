
import { useCallback, useEffect, useState } from 'react'
import { Search, RefreshCw, Eye, X, LoaderCircle, Save } from 'lucide-react'
import { supabase } from '../../lib/supabase.js'

const orderStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Rejected', 'Cancelled']
const paymentStatuses = ['Unpaid', 'Paid', 'Failed', 'Refunded']

const money = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0))

const dateFormat = (value) =>
  value ? new Date(value).toLocaleString() : '—'

const inputClass =
  'rounded-xl border border-[#E7E0D4] bg-white px-3 py-2 text-sm text-[#29251F] outline-none dark:border-[#383A42] dark:bg-[#202126] dark:text-white'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [editStatus, setEditStatus] = useState('')
  const [editPayment, setEditPayment] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [orderResult, customerResult, itemResult] = await Promise.all([
        supabase
          .from('orders')
          .select('id, order_number, customer_id, subtotal, total, currency, status, payment_status, payment_method, source, shipping_address, notes, created_at, updated_at')
          .order('created_at', { ascending: false }),

        supabase
          .from('customers')
          .select('id, name, email, phone'),

        supabase
          .from('order_items')
          .select('id, order_id, product_id, product_name, quantity, unit_price, line_total'),
      ])

      if (orderResult.error) throw orderResult.error
      if (customerResult.error) throw customerResult.error
      if (itemResult.error) throw itemResult.error

      setOrders(orderResult.data || [])
      setCustomers(customerResult.data || [])
      setItems(itemResult.data || [])
    } catch (err) {
      console.error('Orders loading error:', err)
      setError(err.message || 'Unable to load orders.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const customerFor = (order) =>
    customers.find((customer) => customer.id === order.customer_id)

  const filteredOrders = orders.filter((order) => {
    const customer = customerFor(order)
    const term = search.toLowerCase()

    const matchesSearch =
      order.order_number?.toLowerCase().includes(term) ||
      order.id?.toLowerCase().includes(term) ||
      customer?.name?.toLowerCase().includes(term) ||
      customer?.email?.toLowerCase().includes(term) ||
      customer?.phone?.toLowerCase().includes(term)

    const matchesStatus =
      statusFilter === 'All' || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  function openDetails(order) {
    setSelected(order)
    setEditStatus(order.status)
    setEditPayment(order.payment_status)
    setError('')
    setNotice('')
  }

  async function saveOrder() {
    if (!selected) return

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: editStatus,
          payment_status: editPayment,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selected.id)

      if (updateError) throw updateError

      setNotice('Order updated successfully.')
      setSelected(null)
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to update order.')
    } finally {
      setSaving(false)
    }
  }

  const orderItems = selected
    ? items.filter((item) => item.order_id === selected.id)
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#29251F] dark:text-white">Order Management</h2>
          <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            View orders, products, customer information and payment status.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="rounded-xl border border-[#E7E0D4] p-3 text-[#29251F] dark:border-[#383A42] dark:text-white"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ['Total Orders', orders.length],
          ['Pending Orders', orders.filter((o) => o.status === 'Pending').length],
          ['Paid Orders', orders.filter((o) => o.payment_status === 'Paid').length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
            <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">{label}</p>
            <p className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A49A8C]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, customer, email or phone..."
            className={`w-full py-3 pl-11 pr-4 ${inputClass}`}
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
          <option value="All">All statuses</option>
          {orderStatuses.map((status) => <option key={status}>{status}</option>)}
        </select>
      </div>

      {error && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
      {notice && <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">{notice}</div>}

      <div className="overflow-hidden rounded-2xl border border-[#E7E0D4] bg-white dark:border-[#383A42] dark:bg-[#202126]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            <LoaderCircle className="mx-auto mb-2 animate-spin" /> Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#776C5D] dark:text-[#A1A6AF]">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-[#F7F3EA] text-xs uppercase text-[#776C5D] dark:bg-[#292B30] dark:text-[#A1A6AF]">
                <tr>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E0D4] dark:divide-[#383A42]">
                {filteredOrders.map((order) => {
                  const customer = customerFor(order)
                  return (
                    <tr key={order.id}>
                      <td className="px-5 py-4 font-semibold text-[#29251F] dark:text-white">
                        {order.order_number}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#29251F] dark:text-white">{customer?.name || 'Customer not found'}</p>
                        <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">{customer?.phone || '—'}</p>
                      </td>
                      <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">{dateFormat(order.created_at)}</td>
                      <td className="px-5 py-4 font-semibold text-[#29251F] dark:text-white">{money(order.total)}</td>
                      <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">{order.payment_status}</td>
                      <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">{order.status}</td>
                      <td className="px-5 py-4">
                        <button onClick={() => openDetails(order)} className="flex items-center gap-2 rounded-lg border border-[#E7E0D4] px-3 py-2 text-xs font-semibold text-[#29251F] dark:border-[#383A42] dark:text-white">
                          <Eye size={15} /> View / Edit
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 dark:bg-[#202126]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#29251F] dark:text-white">Order #{selected.order_number}</h3>
              <button onClick={() => setSelected(null)} className="text-[#776C5D]"><X /></button>
            </div>

            {(() => {
              const customer = customerFor(selected)
              return (
                <div className="mt-5 rounded-xl bg-[#F7F3EA] p-4 text-sm dark:bg-[#292B30]">
                  <p className="font-semibold text-[#29251F] dark:text-white">{customer?.name || 'Customer not found'}</p>
                  <p className="mt-1 text-[#776C5D] dark:text-[#A1A6AF]">{customer?.email || '—'} · {customer?.phone || '—'}</p>
                  <p className="mt-2 text-[#776C5D] dark:text-[#A1A6AF]">Order date: {dateFormat(selected.created_at)}</p>
                  <p className="mt-1 text-[#776C5D] dark:text-[#A1A6AF]">Shipping: {selected.shipping_address}</p>
                </div>
              )
            })()}

            <h4 className="mt-6 font-bold text-[#29251F] dark:text-white">Items</h4>
            <div className="mt-3 space-y-2">
              {orderItems.length === 0 ? (
                <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">No order items found.</p>
              ) : orderItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E0D4] p-3 text-sm dark:border-[#383A42]">
                  <div>
                    <p className="font-semibold text-[#29251F] dark:text-white">{item.product_name}</p>
                    <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">{item.quantity} × {money(item.unit_price)}</p>
                  </div>
                  <p className="font-semibold text-[#29251F] dark:text-white">{money(item.line_total)}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-1 text-right text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              <p>Subtotal: {money(selected.subtotal)}</p>
              <p className="text-lg font-bold text-[#29251F] dark:text-white">Total: {money(selected.total)}</p>
              <p>Method: {selected.payment_method || '—'} · Source: {selected.source}</p>
              {selected.notes && <p>Notes: {selected.notes}</p>}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-[#776C5D] dark:text-[#A1A6AF]">
                Order Status
                <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className={`${inputClass} mt-2 w-full`}>
                  {orderStatuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>

              <label className="text-sm font-medium text-[#776C5D] dark:text-[#A1A6AF]">
                Payment Status
                <select value={editPayment} onChange={(e) => setEditPayment(e.target.value)} className={`${inputClass} mt-2 w-full`}>
                  {paymentStatuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={saveOrder} disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#29251F] py-3 font-semibold text-white disabled:opacity-50 dark:bg-[#E5E7EB] dark:text-[#101014]">
                {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button onClick={() => setSelected(null)} className="rounded-xl border border-[#E7E0D4] px-5 py-3 text-sm font-semibold text-[#29251F] dark:border-[#383A42] dark:text-white">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
