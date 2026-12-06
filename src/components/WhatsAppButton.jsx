
import { useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

export default function WhatsAppButton() {
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    let mounted = true

    async function loadWhatsAppSettings() {
      const { data, error } = await supabase
        .from('whatsapp_settings')
        .select('phone_number, enabled')
        .eq('id', true)
        .maybeSingle()

      if (!mounted || error || !data) return

      setSettings(data)
    }

    loadWhatsAppSettings()

    return () => {
      mounted = false
    }
  }, [])

  const phone = settings?.phone_number?.replace(/\D/g, '')

  if (!settings?.enabled || !phone) return null

  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-[9999] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-110 hover:bg-[#20BA5A]"
    >
      <MessageCircle size={30} fill="white" stroke="#25D366" />
    </a>
  )
}
