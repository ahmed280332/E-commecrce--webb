
import { useCallback, useEffect, useState } from 'react'
import {
  MessageCircle,
  Save,
  RefreshCw,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react'
import { supabase } from '../../lib/supabase.js'

const inputClass =
  'w-full rounded-xl border border-[#E7E0D4] bg-white px-4 py-3 text-sm text-[#29251F] outline-none focus:border-[#A58A65] dark:border-[#383A42] dark:bg-[#202126] dark:text-white'

export default function WhatsAppSettings() {
  const [phone, setPhone] = useState('')
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadSettings = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error: fetchError } = await supabase
      .from('whatsapp_settings')
      .select('phone_number, enabled')
      .eq('id', true)
      .maybeSingle()

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setPhone(data?.phone_number || '')
      setEnabled(data?.enabled || false)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  async function saveSettings(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    // WhatsApp link requires country code and digits only.
    const cleanPhone = phone.replace(/\D/g, '')

    if (enabled && (cleanPhone.length < 8 || cleanPhone.length > 15)) {
      setError('Enter a valid WhatsApp number with country code. Use digits only.')
      setSaving(false)
      return
    }

    const { error: saveError } = await supabase
      .from('whatsapp_settings')
      .upsert(
        {
          id: true,
          phone_number: cleanPhone,
          enabled,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )

    if (saveError) {
      setError(saveError.message)
    } else {
      setPhone(cleanPhone)
      setNotice('WhatsApp settings saved successfully.')
    }

    setSaving(false)
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-sm text-[#776C5D] dark:text-[#A1A6AF]">
        <LoaderCircle className="mx-auto mb-2 animate-spin" />
        Loading WhatsApp settings...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#29251F] dark:text-white">
          WhatsApp Settings
        </h2>
        <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
          Add your WhatsApp number to let customers contact your store directly.
        </p>
      </div>

      <form
        onSubmit={saveSettings}
        className="space-y-6 rounded-2xl border border-[#E7E0D4] bg-white p-6 dark:border-[#383A42] dark:bg-[#202126]"
      >
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-600 dark:bg-emerald-500/10">
            <MessageCircle size={30} />
          </div>
          <div>
            <h3 className="font-bold text-[#29251F] dark:text-white">
              Direct WhatsApp Chat
            </h3>
            <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              Customers can message you without an API integration.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#29251F] dark:text-white">
            WhatsApp Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="923001234567"
            className={inputClass}
          />
          <p className="mt-2 text-xs text-[#776C5D] dark:text-[#A1A6AF]">
            Include your country code. Example for Pakistan: 923001234567.
            Do not add +, spaces or dashes.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl bg-[#F7F3EA] p-4 dark:bg-[#292B30]">
          <div>
            <p className="font-semibold text-[#29251F] dark:text-white">
              Show WhatsApp button on website
            </p>
            <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">
              Enable or hide the floating chat button.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled((current) => !current)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
              enabled ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                enabled ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {notice && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
            <CheckCircle2 size={18} />
            {notice}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#29251F] px-5 py-3 font-semibold text-white disabled:opacity-50 dark:bg-[#E5E7EB] dark:text-[#101014]"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>

          <button
            type="button"
            onClick={loadSettings}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E7E0D4] px-5 py-3 text-sm font-semibold text-[#29251F] dark:border-[#383A42] dark:text-white"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <p className="text-xs text-[#776C5D] dark:text-[#A1A6AF]">
          Your number is displayed to website visitors only when the WhatsApp
          button is enabled.
        </p>
      </form>
    </div>
  )
}
