
import { useEffect, useState } from 'react'
import { supabase } from "../../lib/supabase.js"
import {
  Plus, Search, Pencil, Trash2, X, Upload,
  Package, LoaderCircle, Image as ImageIcon
} from 'lucide-react'

const emptyForm = {
  name: '',
  description: '',
  price: '',
  sale_price: '',
  stock: '0',
  category_id: '',
  is_active: true,
  benefits: '',
}

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-6)
}

const inputClass =
  'mt-1 w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500'

const labelClass =
  'text-sm font-medium text-gray-700 dark:text-gray-300'

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [files, setFiles] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)

    const [productResult, categoryResult, imageResult] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').eq('is_active', true).order('name'),
      supabase.from('product_images').select('*').order('display_order'),
    ])

    if (productResult.error) {
      setMessage(productResult.error.message)
    } else {
      const images = imageResult.data || []
      const rows = (productResult.data || []).map((product) => ({
        ...product,
        images: images.filter((image) => image.product_id === product.id),
      }))
      setProducts(rows)
    }

    if (categoryResult.error) {
      setMessage(categoryResult.error.message)
    } else {
      setCategories(categoryResult.data || [])
    }

    if (imageResult.error) {
      setMessage(imageResult.error.message)
    }

    setLoading(false)
  }

  function openAddModal() {
    setEditingId(null)
    setForm(emptyForm)
    setFiles([])
    setMessage('')
    setModalOpen(true)
  }

  function openEditModal(product) {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      sale_price: product.sale_price == null ? '' : String(product.sale_price),
      stock: String(product.stock ?? 0),
      category_id: product.category_id || '',
      is_active: product.is_active,
      benefits: Array.isArray(product.benefits)
        ? product.benefits.join('\n')
        : '',
    })
    setFiles([])
    setMessage('')
    setModalOpen(true)
  }

  async function uploadImages(productId) {
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const extension = file.name.split('.').pop()
      const path = `${productId}/${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(path, file, { upsert: false })

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(path)

      const { error: imageError } = await supabase
        .from('product_images')
        .insert({
          product_id: productId,
          image_url: data.publicUrl,
          display_order: i,
        })

      if (imageError) throw imageError
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      if (!form.name.trim()) throw new Error('Product name is required')

      if (form.price === '' || Number(form.price) < 0) {
        throw new Error('Enter a valid product price')
      }

      if (
        form.sale_price !== '' &&
        (Number(form.sale_price) < 0 || Number(form.sale_price) > Number(form.price))
      ) {
        throw new Error('Sale price cannot be greater than regular price')
      }

      const payload = {
        name: form.name.trim(),
        slug: editingId
          ? products.find((p) => p.id === editingId)?.slug
          : makeSlug(form.name),
        description: form.description,
        price: Number(form.price),
        sale_price: form.sale_price === '' ? null : Number(form.sale_price),
        stock: Math.max(0, Number(form.stock) || 0),
        category_id: form.category_id || null,
        is_active: form.is_active,
        benefits: form.benefits
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
      }

      let productId = editingId

      if (editingId) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId)

        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(payload)
          .select('id')
          .single()

        if (error) throw error
        productId = data.id
      }

      if (files.length) {
        await uploadImages(productId)
      }

      setModalOpen(false)
      setFiles([])
      setForm(emptyForm)
      setMessage(editingId ? 'Product updated successfully!' : 'Product added successfully!')
      await loadData()
    } catch (error) {
      setMessage(error.message || 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return

    try {
      const { error: imageDeleteError } = await supabase
        .from('product_images')
        .delete()
        .eq('product_id', product.id)

      if (imageDeleteError) throw imageDeleteError

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id)

      if (error) throw error

      setMessage('Product deleted successfully!')
      await loadData()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Product Management
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Add and manage your store products
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-medium transition"
        >
          <Plus size={19} /> Add Product
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm dark:bg-emerald-500/10 dark:text-emerald-400">
          {message}
        </div>
      )}

      {/* Search */}
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <LoaderCircle className="animate-spin text-emerald-600" size={30} />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <Package className="mx-auto text-gray-300 dark:text-gray-600" size={40} />
            <p className="mt-3 text-gray-500 dark:text-gray-400">
              No products found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-300">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3 min-w-48">
                        {product.images?.[0]?.image_url ? (
                          <img
                            src={product.images[0].image_url}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                            <ImageIcon className="text-gray-400" size={20} />
                          </div>
                        )}

                        <span className="font-semibold text-gray-900 dark:text-white">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-gray-700 dark:text-gray-300">
                      <div className="font-medium">
                        ${Number(product.sale_price ?? product.price).toFixed(2)}
                      </div>
                      {product.sale_price != null && (
                        <div className="text-xs text-gray-400 dark:text-gray-500 line-through">
                          ${Number(product.price).toFixed(2)}
                        </div>
                      )}
                    </td>

                    <td className="p-4 text-gray-700 dark:text-gray-300">
                      {product.stock}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          product.is_active
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10 transition"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => deleteProduct(product)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10 transition"
                          title="Delete"
                        >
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4">

          <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>

              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Product Name */}
              <div>
                <label className={labelClass}>Product Name *</label>

                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass}
                  placeholder="Enter product name"
                />
              </div>

              {/* Description */}
              <div>
                <label className={labelClass}>Description</label>

                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputClass}
                  placeholder="Product description"
                />
              </div>

              {/* Price, Stock, Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>
                  <label className={labelClass}>Price *</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className={inputClass}
                    placeholder="Regular price"
                  />
                </div>

                <div>
                  <label className={labelClass}>Sale Price</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.sale_price}
                    onChange={(e) => setForm({ ...form, sale_price: e.target.value })}
                    className={inputClass}
                    placeholder="Discounted price"
                  />
                </div>

                <div>
                  <label className={labelClass}>Stock Quantity</label>

                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Category</label>

                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">No category</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Benefits */}
              <div>
                <label className={labelClass}>
                  Product Benefits (one per line)
                </label>

                <textarea
                  rows="3"
                  value={form.benefits}
                  onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                  className={inputClass}
                  placeholder={'Premium quality\nFast delivery\nWarranty included'}
                />
              </div>

              {/* Images */}
              <div>
                <label className={labelClass}>Product Images</label>

                <label className="mt-2 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 rounded-xl p-6 cursor-pointer hover:border-emerald-500 transition">
                  <Upload className="text-emerald-600 mb-2" size={25} />

                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Click to upload images
                  </span>

                  <span className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    JPG, PNG or WebP — max 5 MB each
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                </label>

                {files.length > 0 && (
                  <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-2">
                    {files.length} image(s) selected
                  </p>
                )}
              </div>

              {/* Active Status */}
              <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />

                Product is active and visible in store
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={saving}
                className="w-full flex justify-center items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold transition"
              >
                {saving && <LoaderCircle className="animate-spin" size={18} />}

                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Product'
                    : 'Save Product'}
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  )
}
