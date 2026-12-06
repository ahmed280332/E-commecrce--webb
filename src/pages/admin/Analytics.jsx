
import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, DollarSign, ShoppingBag, Users, Clock, LoaderCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase.js'

const money = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))

function monthKey(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
}

export default function Analytics() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [orderResult, customerResult] = await Promise.all([
        supabase
          .from('orders')
          .select('id, total, status, payment_status, created_at')
          .order('created_at', { ascending: true }),

        supabase
          .from('customers')
          .select('id, created_at')
          .order('created_at', { ascending: true }),
      ])

      if (orderResult.error) throw orderResult.error
      if (customerResult.error) throw customerResult.error

      setOrders(orderResult.data || [])
      setCustomers(customerResult.data || [])
    } catch (err) {
      console.error('Analytics error:', err)
      setError(err.message || 'Unable to load analytics.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const paidOrders = orders.filter((order) => order.payment_status === 'Paid')
  const revenue = paidOrders.reduce((sum, order) => sum + Number(order.total || 0), 0)
  const pending = orders.filter((order) => order.status === 'Pending').length
  const delivered = orders.filter((order) => order.status === 'Delivered').length

  const now = new Date()
  const currentMonth = monthKey(now)
  const newCustomers = customers.filter(
    (customer) => customer.created_at && monthKey(customer.created_at) === currentMonth
  ).length

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    const key = monthKey(date)
    const monthOrders = paidOrders.filter(
      (order) => order.created_at && monthKey(order.created_at) === key
    )
    const monthCustomers = customers.filter(
      (customer) => customer.created_at && monthKey(customer.created_at) === key
    )

    return {
      key,
      label: monthLabel(date),
      revenue: monthOrders.reduce((sum, order) => sum + Number(order.total || 0), 0),
      customers: monthCustomers.length,
    }
  })

  const maxRevenue = Math.max(...months.map((month) => month.revenue), 1)
  const maxCustomers = Math.max(...months.map((month) => month.customers), 1)

  const cards = [
    { label: 'Total Revenue', value: money(revenue), icon: DollarSign, detail: 'Paid orders only' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, detail: `${delivered} delivered` },
    { label: 'Total Customers', value: customers.length, icon: Users, detail: `${newCustomers} joined this month` },
    { label: 'Pending Orders', value: pending, icon: Clock, detail: 'Awaiting processing' },
  ]

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-[#776C5D] dark:text-[#A1A6AF]">
        <LoaderCircle className="mx-auto mb-2 animate-spin" /> Loading analytics...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#29251F] dark:text-white">Store Analytics</h2>
          <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            Sales, customer growth and order performance.
          </p>
        </div>
        <button onClick={loadData} className="rounded-xl border border-[#E7E0D4] p-3 text-[#29251F] dark:border-[#383A42] dark:text-white">
          <RefreshCw size={18} />
        </button>
      </div>

      {error && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, detail }) => (
          <div key={label} className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">{label}</p>
              <Icon className="text-[#8D7656]" size={21} />
            </div>
            <p className="mt-4 text-2xl font-bold text-[#29251F] dark:text-white">{value}</p>
            <p className="mt-2 text-xs text-[#776C5D] dark:text-[#A1A6AF]">{detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
          <h3 className="font-bold text-[#29251F] dark:text-white">Monthly Revenue</h3>
          <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">Last six months · Paid orders</p>

          <div className="mt-6 space-y-4">
            {months.map((month) => (
              <div key={month.key}>
                <div className="mb-1 flex justify-between gap-3 text-xs">
                  <span className="text-[#776C5D] dark:text-[#A1A6AF]">{month.label}</span>
                  <span className="font-semibold text-[#29251F] dark:text-white">{money(month.revenue)}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[#F0EBE1] dark:bg-[#292B30]">
                  <div
                    className="h-full rounded-full bg-[#A58A65]"
                    style={{ width: `${(month.revenue / maxRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
          <h3 className="font-bold text-[#29251F] dark:text-white">Customer Growth</h3>
          <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">New customer registrations by month</p>

          <div className="mt-6 space-y-4">
            {months.map((month) => (
              <div key={month.key}>
                <div className="mb-1 flex justify-between gap-3 text-xs">
                  <span className="text-[#776C5D] dark:text-[#A1A6AF]">{month.label}</span>
                  <span className="font-semibold text-[#29251F] dark:text-white">{month.customers} customers</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[#F0EBE1] dark:bg-[#292B30]">
                  <div
                    className="h-full rounded-full bg-[#8D7656]"
                    style={{ width: `${(month.customers / maxCustomers) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
        <h3 className="font-bold text-[#29251F] dark:text-white">Order Status Summary</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {['Pending', 'Processing', 'Shipped', 'Delivered', 'Confirmed', 'Rejected', 'Cancelled'].map((status) => {
            const count = orders.filter((order) => order.status === status).length
            return (
              <div key={status} className="rounded-xl bg-[#F7F3EA] p-4 dark:bg-[#292B30]">
                <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">{status}</p>
                <p className="mt-2 text-2xl font-bold text-[#29251F] dark:text-white">{count}</p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
