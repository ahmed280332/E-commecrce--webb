
import { useCallback, useEffect, useState } from 'react'
import {
  Search, Plus, Pencil, Trash2, X, RefreshCw,
  Users, ShoppingBag, LoaderCircle, Eye, Mail, Phone, MapPin,
} from 'lucide-react'
import { supabase } from '../../lib/supabase.js'

const inputClass =
  'w-full rounded-xl border border-[#E7E0D4] bg-white px-4 py-3 text-sm text-[#29251F] outline-none focus:border-[#A58A65] dark:border-[#383A42] dark:bg-[#202126] dark:text-white'

const money = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value || 0))

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
}

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [customerResult, orderResult] = await Promise.all([
        supabase
          .from('customers')
          .select('id, name, email, phone, address, created_at')
          .order('created_at', { ascending: false }),

        supabase
          .from('orders')
          .select('id, customer_id, total, status, payment_status, created_at')
          .order('created_at', { ascending: false }),
      ])

      if (customerResult.error) throw customerResult.error
      if (orderResult.error) throw orderResult.error

      setCustomers(customerResult.data || [])
      setOrders(orderResult.data || [])
    } catch (err) {
      console.error('Customers loading error:', err)
      setError(err.message || 'Unable to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const customerOrders = (customerId) =>
    orders.filter((order) => order.customer_id === customerId)

  const filteredCustomers = customers.filter((customer) => {
    const value = search.toLowerCase()
    return (
      customer.name?.toLowerCase().includes(value) ||
      customer.email?.toLowerCase().includes(value) ||
      customer.phone?.toLowerCase().includes(value)
    )
  })

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setShowForm(true)
    setError('')
    setNotice('')
  }

  function openEdit(customer) {
    setEditing(customer)
    setForm({
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
    })
    setShowForm(true)
    setError('')
    setNotice('')
  }

  async function saveCustomer(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim(),
        address: form.address.trim() || null,
      }

      if (!payload.name || !payload.phone) {
        throw new Error('Customer name and phone are required.')
      }

      const result = editing
        ? await supabase
            .from('customers')
            .update(payload)
            .eq('id', editing.id)
        : await supabase
            .from('customers')
            .insert(payload)

      if (result.error) throw result.error

      setShowForm(false)
      setNotice(editing ? 'Customer updated successfully.' : 'Customer added successfully.')
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to save customer.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteCustomer(customer) {
    const count = customerOrders(customer.id).length

    const confirmed = window.confirm(
      `Permanently delete ${customer.name}?\n\nThis will also permanently delete ${count} order(s) and their order items. This action cannot be undone.`
    )

    if (!confirmed) return

    setError('')
    setNotice('')

    const { error: deleteError } = await supabase
      .from('customers')
      .delete()
      .eq('id', customer.id)

    if (deleteError) {
      setError(deleteError.message || 'Unable to delete customer.')
      return
    }

    if (selected?.id === customer.id) setSelected(null)

    setNotice('Customer and related orders were permanently deleted.')
    await loadData()
  }

  const totalSpent = (customerId) =>
    customerOrders(customerId)
      .filter((order) => order.payment_status === 'Paid')
      .reduce((sum, order) => sum + Number(order.total || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#29251F] dark:text-white">
            Customer Management
          </h2>
          <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            Manage customer profiles, contact information and order history.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="rounded-xl border border-[#E7E0D4] p-3 text-[#29251F] dark:border-[#383A42] dark:text-white"
            title="Refresh"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-[#29251F] px-4 py-3 text-sm font-semibold text-white dark:bg-[#E5E7EB] dark:text-[#101014]"
          >
            <Plus size={18} /> Add Customer
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">Total Customers</span>
            <Users className="text-[#8D7656]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">
            {customers.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">Customers with Orders</span>
            <ShoppingBag className="text-[#8D7656]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">
            {new Set(orders.map((order) => order.customer_id).filter(Boolean)).size}
          </p>
        </div>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A49A8C]" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by customer name, email or phone..."
          className={`${inputClass} pl-11`}
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E7E0D4] bg-white dark:border-[#383A42] dark:bg-[#202126]">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            <LoaderCircle className="mx-auto mb-2 animate-spin" />
            Loading customers...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            No customers found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#F7F3EA] text-xs uppercase text-[#776C5D] dark:bg-[#292B30] dark:text-[#A1A6AF]">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Joined Date</th>
                  <th className="px-5 py-4">Orders</th>
                  <th className="px-5 py-4">Paid Total</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E0D4] dark:divide-[#383A42]">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#29251F] dark:text-white">{customer.name}</p>
                      <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">{customer.email || 'No email'}</p>
                    </td>
                    <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">{customer.phone}</td>
                    <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">{formatDate(customer.created_at)}</td>
                    <td className="px-5 py-4 font-semibold text-[#29251F] dark:text-white">{customerOrders(customer.id).length}</td>
                    <td className="px-5 py-4 font-semibold text-[#29251F] dark:text-white">{money(totalSpent(customer.id))}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setSelected(customer)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10" title="View">
                          <Eye size={17} />
                        </button>
                        <button onClick={() => openEdit(customer)} className="rounded-lg p-2 text-[#8D7656] hover:bg-[#F7F3EA] dark:hover:bg-[#292B30]" title="Edit">
                          <Pencil size={17} />
                        </button>
                        <button onClick={() => deleteCustomer(customer)} className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" title="Permanently delete">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={saveCustomer} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 dark:bg-[#202126]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#29251F] dark:text-white">
                {editing ? 'Edit Customer' : 'Add Customer'}
              </h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-[#776C5D]"><X /></button>
            </div>

            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Customer name *" className={inputClass} />
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" className={inputClass} />
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number *" className={inputClass} />
            <textarea rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Address" className={inputClass} />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#29251F] py-3 font-semibold text-white disabled:opacity-50 dark:bg-[#E5E7EB] dark:text-[#101014]">
              {saving && <LoaderCircle size={17} className="animate-spin" />}
              {saving ? 'Saving...' : 'Save Customer'}
            </button>
          </form>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 dark:bg-[#202126]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#29251F] dark:text-white">Customer Details</h3>
              <button onClick={() => setSelected(null)} className="text-[#776C5D]"><X /></button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              <p className="flex items-center gap-2"><Users size={16} /> {selected.name}</p>
              <p className="flex items-center gap-2"><Mail size={16} /> {selected.email || 'No email'}</p>
              <p className="flex items-center gap-2"><Phone size={16} /> {selected.phone}</p>
              <p className="flex items-center gap-2"><MapPin size={16} /> {selected.address || 'No address'}</p>
              <p>Joined: {formatDate(selected.created_at)}</p>
            </div>

            <h4 className="mt-7 font-bold text-[#29251F] dark:text-white">Order History</h4>
            <div className="mt-3 space-y-2">
              {customerOrders(selected.id).length === 0 ? (
                <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">No orders found.</p>
              ) : customerOrders(selected.id).map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7E0D4] p-3 text-sm dark:border-[#383A42]">
                  <div>
                    <p className="font-semibold text-[#29251F] dark:text-white">Order #{order.id.slice(0, 8)}</p>
                    <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">{formatDate(order.created_at)} · {order.status}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#29251F] dark:text-white">{money(order.total)}</p>
                    <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">{order.payment_status}</p>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={() => setSelected(null)} className="mt-6 w-full rounded-xl border border-[#E7E0D4] py-3 text-sm font-semibold text-[#29251F] dark:border-[#383A42] dark:text-white">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
