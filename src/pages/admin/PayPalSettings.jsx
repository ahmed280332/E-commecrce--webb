
import { useEffect, useState } from 'react'
import {
  CreditCard,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  LockKeyhole,
  ExternalLink,
  Globe,
} from 'lucide-react'
import { supabase } from '../../lib/supabase.js'

export default function PayPalSettings() {
  const [settings, setSettings] = useState({
    clientId: '',
    secret: '',
    domain: '',
    mode: 'sandbox',
    enabled: false,
    configured: false,
  })

  const [showSecret, setShowSecret] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function invokeSettings(action, payload = {}) {
    const { data, error } = await supabase.functions.invoke(
      'paypal-settings',
      {
        body: {
          action,
          ...payload,
        },
      }
    )

    if (error) throw error
    if (data?.error) throw new Error(data.error)

    return data
  }

  async function loadSettings() {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const data = await invokeSettings('get')

      setSettings({
        clientId: data.clientId || '',
        secret: '',
        domain: data.domain || '',
        mode: data.mode || 'sandbox',
        enabled: Boolean(data.enabled),
        configured: Boolean(data.configured),
      })
    } catch (err) {
      console.error('PayPal settings load error:', err)
      setError(err.message || 'Unable to load PayPal settings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  function handleChange(event) {
    const { name, value, type, checked } = event.target

    setSettings(current => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSave(event) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (!settings.clientId.trim()) {
        throw new Error('Please enter your PayPal Client ID.')
      }

      if (!settings.domain.trim()) {
        throw new Error('Please enter your website domain.')
      }

      if (!settings.configured && !settings.secret.trim()) {
        throw new Error('Please enter your PayPal Secret Key.')
      }

      await invokeSettings('save', {
        clientId: settings.clientId.trim(),
        secret: settings.secret.trim(),
        domain: settings.domain.trim(),
        mode: settings.mode,
        enabled: settings.enabled,
      })

      setSettings(current => ({
        ...current,
        secret: '',
        configured: true,
      }))

      setMessage('PayPal settings saved successfully.')
    } catch (err) {
      console.error('PayPal settings save error:', err)
      setError(err.message || 'Unable to save PayPal settings.')
    } finally {
      setSaving(false)
    }
  }

  async function handleTestConnection() {
    setTesting(true)
    setError('')
    setMessage('')

    try {
      const data = await invokeSettings('test')

      setMessage(data.message || 'PayPal connection successful.')
    } catch (err) {
      console.error('PayPal connection test error:', err)
      setError(err.message || 'PayPal connection failed.')
    } finally {
      setTesting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <LoaderCircle className="animate-spin text-[#B49A72]" size={32} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F0EBE1] p-3 text-[#8D7656] dark:bg-[#292B30] dark:text-[#D1B78F]">
            <CreditCard size={25} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#29251F] dark:text-white">
              PayPal Payment Settings
            </h2>
            <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              Configure PayPal payments for your online store.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
        <div className="flex items-center gap-3">
          <div className={`rounded-full p-2 ${
            settings.configured
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10'
              : 'bg-amber-50 text-amber-600 dark:bg-amber-500/10'
          }`}>
            {settings.configured
              ? <CheckCircle2 size={22} />
              : <AlertCircle size={22} />
            }
          </div>

          <div>
            <p className="font-semibold text-[#29251F] dark:text-white">
              {settings.configured
                ? 'PayPal Credentials Configured'
                : 'PayPal Not Configured'
              }
            </p>

            <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">
              {settings.configured
                ? 'Your PayPal credentials have been saved.'
                : 'Add your PayPal credentials to get started.'
              }
            </p>
          </div>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          settings.enabled && settings.configured
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
        }`}>
          {settings.enabled && settings.configured
            ? 'Payments Enabled'
            : 'Payments Disabled'
          }
        </span>
      </div>

      {message && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 size={19} className="shrink-0" />
          {message}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126] sm:p-7"
      >
        <div>
          <h3 className="font-bold text-[#29251F] dark:text-white">
            PayPal API Credentials
          </h3>

          <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            Enter the API credentials from your PayPal Developer Dashboard.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-[#29251F] dark:text-white">
            PayPal Client ID
          </label>

          <input
            type="text"
            name="clientId"
            value={settings.clientId}
            onChange={handleChange}
            placeholder="Enter your PayPal Client ID"
            autoComplete="off"
            required
            className="w-full rounded-xl border border-[#E7E0D4] bg-[#F7F3EA] px-4 py-3 text-sm text-[#29251F] outline-none transition focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-[#29251F] dark:text-white">
            PayPal Secret Key
          </label>

          <div className="relative">
            <input
              type={showSecret ? 'text' : 'password'}
              name="secret"
              value={settings.secret}
              onChange={handleChange}
              placeholder={
                settings.configured
                  ? 'Saved securely — enter a new key to replace'
                  : 'Enter your PayPal Secret Key'
              }
              autoComplete="new-password"
              className="w-full rounded-xl border border-[#E7E0D4] bg-[#F7F3EA] px-4 py-3 pr-12 text-sm text-[#29251F] outline-none transition focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
            />

            <button
              type="button"
              onClick={() => setShowSecret(current => !current)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#776C5D] dark:text-[#A1A6AF]"
              aria-label="Toggle secret visibility"
            >
              {showSecret ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">
            Your Secret Key will never be displayed after saving.
          </p>
        </div>

        {/* Website Domain */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-[#29251F] dark:text-white">
            <Globe size={17} />
            Website Domain
          </label>

          <input
            type="text"
            name="domain"
            value={settings.domain}
            onChange={handleChange}
            placeholder="https://your-store.vercel.app"
            autoComplete="url"
            required
            className="w-full rounded-xl border border-[#E7E0D4] bg-[#F7F3EA] px-4 py-3 text-sm text-[#29251F] outline-none transition focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
          />

          <p className="text-xs leading-5 text-[#776C5D] dark:text-[#A1A6AF]">
            Enter your deployed website URL or domain. Example:
            https://your-store.vercel.app. Do not enter a page path.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-[#29251F] dark:text-white">
            PayPal Environment
          </label>

          <select
            name="mode"
            value={settings.mode}
            onChange={handleChange}
            className="w-full rounded-xl border border-[#E7E0D4] bg-[#F7F3EA] px-4 py-3 text-sm text-[#29251F] outline-none focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
          >
            <option value="sandbox">Sandbox — Testing</option>
            <option value="live">Live — Real Payments</option>
          </select>

          <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">
            Use Sandbox while testing. Select Live when ready for real payments.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E7E0D4] bg-[#F7F3EA] p-4 dark:border-[#383A42] dark:bg-[#292B30]">
          <div>
            <p className="font-semibold text-[#29251F] dark:text-white">
              Enable PayPal Payments
            </p>
            <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">
              Allow customers to pay using PayPal.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.enabled}
            onClick={() =>
              setSettings(current => ({
                ...current,
                enabled: !current.enabled,
              }))
            }
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
              settings.enabled ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                settings.enabled ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>

        <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/20">
          <LockKeyhole size={21} className="shrink-0 text-blue-600 dark:text-blue-400" />

          <div>
            <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
              Secure Credential Storage
            </p>
            <p className="mt-1 text-xs leading-5 text-blue-700 dark:text-blue-400">
              PayPal Secret Keys are encrypted and stored on the server.
              They are never returned to the browser.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E7E0D4] pt-5 dark:border-[#383A42] sm:flex-row">
          <button
            type="submit"
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#29251F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#51483D] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#E5E7EB] dark:text-[#101014] dark:hover:bg-white"
          >
            {saving
              ? <LoaderCircle size={18} className="animate-spin" />
              : <Save size={18} />
            }
            {saving ? 'Saving...' : 'Save PayPal Settings'}
          </button>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing || !settings.configured}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E7E0D4] px-5 py-3 text-sm font-semibold text-[#29251F] transition hover:bg-[#F7F3EA] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#383A42] dark:text-white dark:hover:bg-[#292B30]"
          >
            {testing
              ? <LoaderCircle size={18} className="animate-spin" />
              : <RefreshCw size={18} />
            }
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
        <div className="flex items-start gap-3">
          <ShieldCheck size={22} className="shrink-0 text-[#8D7656] dark:text-[#D1B78F]" />

          <div>
            <h3 className="font-bold text-[#29251F] dark:text-white">
              Where can I find my PayPal API credentials?
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#776C5D] dark:text-[#A1A6AF]">
              Open your PayPal Developer Dashboard, create or select an app,
              and copy its Client ID and Secret Key.
            </p>

            <a
              href="https://developer.paypal.com/dashboard/applications"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#8D7656] hover:underline dark:text-[#D1B78F]"
            >
              Open PayPal Developer Dashboard
              <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
