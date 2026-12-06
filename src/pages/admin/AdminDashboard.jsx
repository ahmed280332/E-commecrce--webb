
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import { supabase } from '../../lib/supabase.js'

import WhatsAppSettings from './WhatsAppSettings.jsx'
import Products from './Products.jsx'
import Categories from './Categories.jsx'
import StoreSettings from './StoreSettings.jsx'
import WebsiteBuilder from './WebsiteBuilder.jsx'
import PayPalSettings from './PayPalSettings.jsx'
import Orders from './Orders.jsx'
import Customers from './Customers.jsx'
import Analytics from './Analytics.jsx'

import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  MessageCircle,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Store,
  ChevronRight,
  Sun,
  Moon,
  ArrowUpRight,
  RefreshCw,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  Palette,
  CreditCard,
} from 'lucide-react'

const menuItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Products', icon: Package },
  { name: 'Categories', icon: Tags },
  { name: 'Orders', icon: ShoppingBag },
  { name: 'Customers', icon: Users },
  { name: 'WhatsApp Settings', icon: MessageCircle },
  { name: 'PayPal Settings', icon: CreditCard },
  { name: 'Analytics', icon: BarChart3 },
  { name: 'Store Settings', icon: Settings },
  { name: 'Website Builder', icon: Palette },
]

const money = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount || 0))

const dateFormat = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—'

function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
    Confirmed: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
    Processing: 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400',
    Shipped: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400',
    Delivered: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    Rejected: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
    Cancelled: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || styles.Pending}`}>
      {status || 'Pending'}
    </span>
  )
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#776C5D] dark:text-[#A1A6AF]">
          {title}
        </p>
        <div className="rounded-xl bg-[#F0EBE1] p-3 text-[#8D7656] dark:bg-[#292B30] dark:text-[#E5E7EB]">
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-5 text-3xl font-bold text-[#29251F] dark:text-[#F0F1F2]">
        {value}
      </h3>

      <p className="mt-2 text-xs text-[#776C5D] dark:text-[#A1A6AF]">
        {description}
      </p>
    </div>
  )
}

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const [activeTab, setActiveTab] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const [stats, setStats] = useState({
    revenue: 0,
    orders: 0,
    products: 0,
    customers: 0,
    categories: 0,
    pendingOrders: 0,
    completedOrders: 0,
  })

  const [recentOrders, setRecentOrders] = useState([])

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    setError('')

    try {
      const [
        ordersResponse,
        productsResponse,
        categoriesResponse,
        customersResponse,
      ] = await Promise.all([
        supabase
          .from('orders')
          .select('id, order_number, total, status, payment_status, created_at, customer_id')
          .order('created_at', { ascending: false }),

        supabase
          .from('products')
          .select('id', { count: 'exact', head: true }),

        supabase
          .from('categories')
          .select('id', { count: 'exact', head: true }),

        supabase
          .from('customers')
          .select('id', { count: 'exact', head: true }),
      ])

      if (ordersResponse.error) throw ordersResponse.error
      if (productsResponse.error) throw productsResponse.error
      if (categoriesResponse.error) throw categoriesResponse.error
      if (customersResponse.error) throw customersResponse.error

      const orders = ordersResponse.data || []

      const paidOrders = orders.filter(
        (order) => order.payment_status === 'Paid'
      )

      const revenue = paidOrders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
      )

      setStats({
        revenue,
        orders: orders.length,
        products: productsResponse.count || 0,
        customers: customersResponse.count || 0,
        categories: categoriesResponse.count || 0,
        pendingOrders: orders.filter(
          (order) => order.status === 'Pending'
        ).length,
        completedOrders: orders.filter(
          (order) => order.status === 'Delivered'
        ).length,
      })

      setRecentOrders(orders.slice(0, 8))
    } catch (err) {
      console.error('Dashboard error:', err)
      setError(err.message || 'Unable to load dashboard data.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  async function handleLogout() {
    try {
      await logout()
    } catch (err) {
      console.error('Logout error:', err.message)
    }
  }

  const statCards = [
    {
      title: 'Total Revenue',
      value: money(stats.revenue),
      icon: DollarSign,
      description: 'From paid orders',
    },
    {
      title: 'Total Orders',
      value: stats.orders.toLocaleString(),
      icon: ShoppingBag,
      description: `${stats.pendingOrders} pending orders`,
    },
    {
      title: 'Total Products',
      value: stats.products.toLocaleString(),
      icon: Package,
      description: `${stats.categories} product categories`,
    },
    {
      title: 'Total Customers',
      value: stats.customers.toLocaleString(),
      icon: Users,
      description: 'Registered store customers',
    },
  ]

  return (
    <div className="flex min-h-screen bg-[#F7F3EA] transition-colors duration-300 dark:bg-[#101014]">

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-[#E7E0D4] bg-white transition-all duration-300 dark:border-[#383A42] dark:bg-[#202126] lg:sticky ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#E7E0D4] px-6 dark:border-[#383A42]">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#29251F] p-2.5 text-white dark:bg-[#E5E7EB] dark:text-[#101014]">
              <Store size={23} />
            </div>

            <div>
              <h1 className="font-bold text-[#29251F] dark:text-white">
                Store Admin
              </h1>
              <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">
                Management Panel
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-500 dark:text-gray-300 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-[#A49A8C]">
            Main Menu
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.name

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActiveTab(item.name)
                    setSidebarOpen(false)
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-[#F0EBE1] text-[#29251F] dark:bg-[#383A42] dark:text-white'
                      : 'text-[#776C5D] hover:bg-[#F7F3EA] dark:text-[#C6CBD2] dark:hover:bg-[#292B30]'
                  }`}
                >
                  <Icon size={19} />
                  <span className="flex-1 text-left">{item.name}</span>
                  {active && <ChevronRight size={17} />}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="border-t border-[#E7E0D4] p-4 dark:border-[#383A42]">
          <div className="mb-3 rounded-xl bg-[#F7F3EA] p-3 dark:bg-[#292B30]">
            <p className="mb-1 text-xs text-[#A49A8C]">Logged in as</p>
            <p className="truncate text-sm font-medium text-[#29251F] dark:text-white">
              {user?.email}
            </p>
            <p className="mt-1 text-xs text-emerald-600">Administrator</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1">
        <header className="flex min-h-20 items-center justify-between gap-3 border-b border-[#E7E0D4] bg-white px-4 py-3 dark:border-[#383A42] dark:bg-[#202126] sm:px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-[#29251F] dark:text-white lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-[#29251F] dark:text-white">
                {activeTab}
              </h2>
              <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">
                Manage your online store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {activeTab === 'Overview' && (
              <button
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
                className="flex items-center gap-2 rounded-xl border border-[#E7E0D4] px-3 py-2 text-sm text-[#29251F] hover:bg-[#F7F3EA] disabled:opacity-50 dark:border-[#383A42] dark:text-white dark:hover:bg-[#292B30]"
              >
                <RefreshCw size={17} className={refreshing ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}

            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl border border-[#E7E0D4] bg-[#F7F3EA] px-3 py-2 text-sm font-medium text-[#29251F] hover:bg-[#E7E0D4] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
            >
              <ArrowUpRight size={18} />
              <span className="hidden sm:inline">Back to Store</span>
            </Link>

            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 rounded-xl border border-[#E7E0D4] bg-[#F7F3EA] px-3 py-2 text-sm text-[#29251F] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              <span className="hidden sm:inline">
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </span>
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-5 lg:p-8">

          {/* Overview */}
          {activeTab === 'Overview' && (
            <>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#29251F] dark:text-white">
                    Welcome back, Admin!
                  </h1>
                  <p className="mt-2 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
                    Here's what's happening with your store.
                  </p>
                </div>

                <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>

              {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Dashboard data could not load</p>
                    <p className="mt-1">{error}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">
                        Pending Orders
                      </p>
                      <h3 className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">
                        {loading ? '—' : stats.pendingOrders}
                      </h3>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-3 text-amber-600 dark:bg-amber-500/10">
                      <Clock size={23} />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">
                        Delivered Orders
                      </p>
                      <h3 className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">
                        {loading ? '—' : stats.completedOrders}
                      </h3>
                    </div>
                    <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10">
                      <CheckCircle2 size={23} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 overflow-hidden rounded-2xl border border-[#E7E0D4] bg-white dark:border-[#383A42] dark:bg-[#202126]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D4] p-5 dark:border-[#383A42]">
                  <div>
                    <h3 className="font-bold text-[#29251F] dark:text-white">
                      Recent Orders
                    </h3>
                    <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">
                      Latest orders received by your store
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveTab('Orders')}
                    className="text-sm font-semibold text-[#8D7656] hover:underline dark:text-[#E5E7EB]"
                  >
                    View all
                  </button>
                </div>

                {loading ? (
                  <div className="p-12 text-center text-sm text-[#776C5D] dark:text-[#A1A6AF]">
                    Loading orders...
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="p-12 text-center">
                    <ShoppingBag size={35} className="mx-auto mb-3 text-[#C6BBAA] dark:text-gray-600" />
                    <p className="font-medium text-[#29251F] dark:text-white">
                      No orders available yet
                    </p>
                    <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
                      New customer orders will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-sm">
                      <thead className="bg-[#F7F3EA] text-xs uppercase text-[#776C5D] dark:bg-[#292B30] dark:text-[#A1A6AF]">
                        <tr>
                          <th className="px-5 py-4">Order</th>
                          <th className="px-5 py-4">Date</th>
                          <th className="px-5 py-4">Total</th>
                          <th className="px-5 py-4">Payment</th>
                          <th className="px-5 py-4">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[#E7E0D4] dark:divide-[#383A42]">
                        {recentOrders.map((order) => (
                          <tr key={order.id}>
                            <td className="px-5 py-4 font-semibold text-[#29251F] dark:text-white">
                              {order.order_number || order.id.slice(0, 8)}
                            </td>
                            <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">
                              {dateFormat(order.created_at)}
                            </td>
                            <td className="px-5 py-4 font-semibold text-[#29251F] dark:text-white">
                              {money(order.total)}
                            </td>
                            <td className="px-5 py-4">
                              <span className={`text-xs font-semibold ${
                                order.payment_status === 'Paid'
                                  ? 'text-emerald-600'
                                  : 'text-amber-600'
                              }`}>
                                {order.payment_status || 'Unpaid'}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <StatusBadge status={order.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Products */}
          {activeTab === 'Products' && <Products />}

          {/* Categories */}
          {activeTab === 'Categories' && <Categories />}

          {/* Orders */}
          {activeTab === 'Orders' && <Orders />}

          {/* Customers */}
          {activeTab === 'Customers' && <Customers />}

          {/* Analytics */}
          {activeTab === 'Analytics' && <Analytics />}

          {/* Store Settings */}
          {activeTab === 'Store Settings' && <StoreSettings />}

          {/* Website Builder */}
          {activeTab === 'Website Builder' && <WebsiteBuilder />}

          {/* PayPal Settings */}
          {activeTab === 'PayPal Settings' && <PayPalSettings />}

          {/* WhatsApp Settings */}
          {activeTab === 'WhatsApp Settings' && <WhatsAppSettings />}

        </div>
      </main>
    </div>
  )
}
