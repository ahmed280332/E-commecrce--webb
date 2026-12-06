
import { useEffect, useState } from 'react'
import { supabase } from "../../lib/supabase.js"
import {
  ImagePlus,
  Save,
  LoaderCircle,
  Upload,
  Eye,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

const INITIAL_SETTINGS = {
  hero_image_url: '',
  hero_title: 'Find What You Truly Love.',
  hero_description: 'Discover our exclusive collection.',
  hero_button_text: 'Explore Collection',
}

const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

export default function StoreSettings() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [])

  // Fetch existing settings
  const fetchSettings = async () => {
    try {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .limit(1)
        .maybeSingle()

      if (error) throw error

      if (data) {
        const updatedSettings = {
          hero_image_url: data.hero_image_url || '',
          hero_title: data.hero_title || INITIAL_SETTINGS.hero_title,
          hero_description:
            data.hero_description || INITIAL_SETTINGS.hero_description,
          hero_button_text:
            data.hero_button_text || INITIAL_SETTINGS.hero_button_text,
        }

        setSettings(updatedSettings)
        setPreview(updatedSettings.hero_image_url)
      }
    } catch (err) {
      console.error('Fetch settings error:', err)
      setError(err.message || 'Unable to load store settings.')
    } finally {
      setLoading(false)
    }
  }

  // Select banner image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    setError('')
    setMessage('')

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPG, PNG and WEBP images are allowed.')
      e.target.value = ''
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Image size must be less than 5MB.')
      e.target.value = ''
      return
    }

    if (preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview)
    }

    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  // Upload image to Supabase Storage
  const uploadBanner = async (file) => {
    const extensionMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }

    const extension = extensionMap[file.type]

    if (!extension) {
      throw new Error('Unsupported image format.')
    }

    const fileName = `hero-${crypto.randomUUID()}.${extension}`

    const { data, error } = await supabase.storage
      .from('store-banners')
      .upload(fileName, file, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      })

    if (error) {
      console.error('Supabase storage upload error:', error)

      throw new Error(
        `Image upload failed: ${error.message}. Check store-banners bucket settings and Storage policies.`
      )
    }

    if (!data?.path) {
      throw new Error('Image uploaded but Storage did not return a file path.')
    }

    const { data: publicData } = supabase.storage
      .from('store-banners')
      .getPublicUrl(data.path)

    if (!publicData?.publicUrl) {
      throw new Error('Could not generate the banner public URL.')
    }

    return publicData.publicUrl
  }

  // Save settings
  const handleSave = async () => {
    try {
      setSaving(true)
      setError('')
      setMessage('')

      let imageUrl = settings.hero_image_url

      // Upload selected image first
      if (imageFile) {
        imageUrl = await uploadBanner(imageFile)
      }

      // Get existing settings row
      const { data: existing, error: fetchError } = await supabase
        .from('store_settings')
        .select('id')
        .limit(1)
        .maybeSingle()

      if (fetchError) throw fetchError

      const payload = {
        hero_image_url: imageUrl,
        hero_title: settings.hero_title.trim(),
        hero_description: settings.hero_description.trim(),
        hero_button_text: settings.hero_button_text.trim(),
        updated_at: new Date().toISOString(),
      }

      let result

      if (existing) {
        result = await supabase
          .from('store_settings')
          .update(payload)
          .eq('id', existing.id)
      } else {
        result = await supabase
          .from('store_settings')
          .insert(payload)
      }

      if (result.error) throw result.error

      setSettings((prev) => ({
        ...prev,
        hero_image_url: imageUrl,
      }))

      if (preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview)
      }

      setPreview(imageUrl)
      setImageFile(null)
      setMessage('Your store banner settings have been saved successfully!')
    } catch (err) {
      console.error('Save settings error:', err)

      setError(err.message || 'Something went wrong while saving settings.')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <LoaderCircle
          className="animate-spin text-[#B49A72]"
          size={32}
        />
      </div>
    )
  }

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B49A72]">
          Store customization
        </p>

        <h1 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white sm:text-3xl">
          Hero Banner Settings
        </h1>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Customize the main banner displayed on your storefront.
        </p>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
          <CheckCircle2 size={19} />
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span className="break-words">{error}</span>
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-2">

        {/* FORM */}
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-[#383A42] dark:bg-[#202126] sm:p-7">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#F0EBE1] p-3 text-[#9D8058] dark:bg-[#292B30] dark:text-[#D0D3D8]">
              <ImagePlus size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Banner Content
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Edit your homepage hero section
              </p>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Banner Image
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center transition hover:border-[#B49A72] dark:border-[#383A42] dark:bg-[#17181D]">
              <Upload size={27} className="text-[#B49A72]" />

              <span className="mt-3 text-sm font-medium text-gray-800 dark:text-gray-200">
                {imageFile ? 'Choose another image' : 'Click to upload banner'}
              </span>

              <span className="mt-1 text-xs text-gray-500">
                JPG, PNG or WEBP · Maximum 5MB
              </span>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {imageFile && (
              <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                Selected: {imageFile.name}
              </p>
            )}
          </div>

          {/* Heading */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Heading
            </label>

            <input
              name="hero_title"
              value={settings.hero_title}
              onChange={handleChange}
              placeholder="Find What You Truly Love."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#17181D] dark:text-white"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>

            <textarea
              name="hero_description"
              value={settings.hero_description}
              onChange={handleChange}
              rows={4}
              placeholder="Write your banner description..."
              className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#17181D] dark:text-white"
            />
          </div>

          {/* Button Text */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Button Text
            </label>

            <input
              name="hero_button_text"
              value={settings.hero_button_text}
              onChange={handleChange}
              placeholder="Explore Collection"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#17181D] dark:text-white"
            />
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#29251F] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#494238] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#E5E7EB] dark:text-[#101014] dark:hover:bg-white"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>

          <button
            type="button"
            onClick={fetchSettings}
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            Reload Saved Settings
          </button>
        </div>

        {/* LIVE PREVIEW */}
        <div className="space-y-4">

          <div className="flex items-center gap-2">
            <Eye size={18} className="text-[#B49A72]" />

            <h2 className="font-semibold text-gray-900 dark:text-white">
              Banner Preview
            </h2>
          </div>

          <div className="relative flex min-h-[350px] items-center overflow-hidden rounded-2xl bg-[#29251F] p-7 sm:min-h-[430px] sm:p-10">

            {preview && (
              <img
                src={preview}
                alt="Banner preview"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div className="absolute inset-0 bg-black/55" />

            <div className="relative z-10 max-w-md">

              <p className="text-xs font-semibold tracking-[0.2em] text-[#D9C5A5]">
                DISCOVER SOMETHING SPECIAL
              </p>

              <h3 className="mt-5 text-3xl font-semibold leading-tight text-white sm:text-4xl">
                {settings.hero_title || 'Your banner heading'}
              </h3>

              <p className="mt-4 text-sm leading-7 text-white/80">
                {settings.hero_description || 'Your banner description'}
              </p>

              <span className="mt-7 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#29251F]">
                {settings.hero_button_text || 'Explore Collection'}
              </span>
            </div>
          </div>

          <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
            Preview updates as you edit your banner. Save Changes to publish it.
          </p>
        </div>
      </div>
    </div>
  )
}
