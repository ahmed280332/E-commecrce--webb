
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Tags,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../../lib/supabase.js'

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const dateFormat = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    name: '',
    slug: '',
    is_active: true,
  })

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('categories')
      .select('id, name, slug, is_active, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
      setCategories([])
    } else {
      setCategories(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  function openAddForm() {
    setEditingId(null)
    setForm({
      name: '',
      slug: '',
      is_active: true,
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function openEditForm(category) {
    setEditingId(category.id)
    setForm({
      name: category.name || '',
      slug: category.slug || '',
      is_active: category.is_active,
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function closeForm() {
    if (saving) return
    setShowForm(false)
    setEditingId(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const name = form.name.trim()
    const slug = slugify(form.slug || name)

    if (!name) {
      setError('Category name is required.')
      return
    }

    if (!slug) {
      setError('Please enter a valid category name or slug.')
      return
    }

    setSaving(true)

    const payload = {
      name,
      slug,
      is_active: form.is_active,
    }

    try {
      let result

      if (editingId) {
        result = await supabase
          .from('categories')
          .update(payload)
          .eq('id', editingId)
      } else {
        result = await supabase
          .from('categories')
          .insert(payload)
      }

      if (result.error) throw result.error

      setShowForm(false)
      setEditingId(null)
      setForm({ name: '', slug: '', is_active: true })
      setSuccess(
        editingId
          ? 'Category updated successfully.'
          : 'Category created successfully.'
      )

      await fetchCategories()
    } catch (err) {
      setError(err.message || 'Unable to save category.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(category) {
    setError('')
    setSuccess('')

    const { error } = await supabase
      .from('categories')
      .update({ is_active: !category.is_active })
      .eq('id', category.id)

    if (error) {
      setError(error.message)
      return
    }

    setSuccess('Category status updated.')
    fetchCategories()
  }

  async function deleteCategory(category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    )

    if (!confirmed) return

    setDeletingId(category.id)
    setError('')
    setSuccess('')

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', category.id)

    if (error) {
      setError(
        error.message.includes('foreign key')
          ? 'This category is assigned to products. Move those products to another category before deleting it.'
          : error.message
      )
    } else {
      setSuccess('Category deleted successfully.')
      await fetchCategories()
    }

    setDeletingId(null)
  }

  const filteredCategories = categories.filter((category) => {
    const query = search.toLowerCase()

    return (
      category.name.toLowerCase().includes(query) ||
      category.slug.toLowerCase().includes(query)
    )
  })

  const activeCount = categories.filter((item) => item.is_active).length
  const inactiveCount = categories.length - activeCount

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#29251F] dark:text-white">
            Categories
          </h2>
          <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            Create and manage your product categories.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center gap-2 rounded-xl bg-[#29251F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#494238] dark:bg-[#E5E7EB] dark:text-[#101014]"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              Total Categories
            </p>
            <Tags className="text-[#8D7656]" size={22} />
          </div>
          <h3 className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">
            {categories.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              Active Categories
            </p>
            <CheckCircle2 className="text-emerald-600" size={22} />
          </div>
          <h3 className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">
            {activeCount}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 dark:border-[#383A42] dark:bg-[#202126]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              Inactive Categories
            </p>
            <XCircle className="text-red-500" size={22} />
          </div>
          <h3 className="mt-3 text-3xl font-bold text-[#29251F] dark:text-white">
            {inactiveCount}
          </h3>
        </div>
      </div>

      {/* Search and refresh */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A49A8C]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full rounded-xl border border-[#E7E0D4] bg-white py-3 pl-11 pr-4 text-sm text-[#29251F] outline-none focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#202126] dark:text-white"
          />
        </div>

        <button
          onClick={fetchCategories}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[#E7E0D4] bg-white px-4 py-3 text-sm text-[#29251F] hover:bg-[#F0EBE1] disabled:opacity-50 dark:border-[#383A42] dark:bg-[#202126] dark:text-white dark:hover:bg-[#292B30]"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Category table */}
      <div className="overflow-hidden rounded-2xl border border-[#E7E0D4] bg-white dark:border-[#383A42] dark:bg-[#202126]">
        <div className="border-b border-[#E7E0D4] p-5 dark:border-[#383A42]">
          <h3 className="font-bold text-[#29251F] dark:text-white">
            All Categories
          </h3>
          <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">
            {filteredCategories.length} categories found
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
            <LoaderCircle size={20} className="animate-spin" />
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-12 text-center">
            <Tags size={38} className="mx-auto mb-3 text-[#B49A72]" />
            <h3 className="font-semibold text-[#29251F] dark:text-white">
              No categories found
            </h3>
            <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
              Add your first category or try another search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-[#F7F3EA] text-xs uppercase text-[#776C5D] dark:bg-[#292B30] dark:text-[#A1A6AF]">
                <tr>
                  <th className="px-5 py-4">Category Name</th>
                  <th className="px-5 py-4">Slug</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E7E0D4] dark:divide-[#383A42]">
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td className="px-5 py-4 font-semibold text-[#29251F] dark:text-white">
                      {category.name}
                    </td>

                    <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">
                      {category.slug}
                    </td>

                    <td className="px-5 py-4 text-[#776C5D] dark:text-[#A1A6AF]">
                      {dateFormat(category.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => toggleStatus(category)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          category.is_active
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                        }`}
                      >
                        {category.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditForm(category)}
                          title="Edit category"
                          className="rounded-lg border border-[#E7E0D4] p-2 text-[#776C5D] hover:bg-[#F0EBE1] dark:border-[#383A42] dark:text-white dark:hover:bg-[#292B30]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteCategory(category)}
                          disabled={deletingId === category.id}
                          title="Delete category"
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
                        >
                          {deletingId === category.id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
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

      {/* Add/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-[#E7E0D4] bg-white p-6 shadow-2xl dark:border-[#383A42] dark:bg-[#202126]">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#29251F] dark:text-white">
                  {editingId ? 'Edit Category' : 'Add New Category'}
                </h3>
                <p className="mt-1 text-sm text-[#776C5D] dark:text-[#A1A6AF]">
                  Enter your category details below.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-[#776C5D] hover:bg-[#F0EBE1] dark:text-white dark:hover:bg-[#292B30]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#29251F] dark:text-white">
                  Category Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                      slug: editingId ? prev.slug : slugify(e.target.value),
                    }))
                  }
                  placeholder="Example: Men's Clothing"
                  className="w-full rounded-xl border border-[#E7E0D4] bg-white px-4 py-3 text-sm text-[#29251F] outline-none focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#29251F] dark:text-white">
                  Category Slug *
                </label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      slug: slugify(e.target.value),
                    }))
                  }
                  placeholder="mens-clothing"
                  className="w-full rounded-xl border border-[#E7E0D4] bg-white px-4 py-3 text-sm text-[#29251F] outline-none focus:border-[#B49A72] dark:border-[#383A42] dark:bg-[#292B30] dark:text-white"
                />
                <p className="mt-1 text-xs text-[#776C5D] dark:text-[#A1A6AF]">
                  Used in category URLs. Use lowercase letters and hyphens.
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#F7F3EA] p-4 dark:bg-[#292B30]">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_active: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#8D7656]"
                />
                <span className="text-sm font-medium text-[#29251F] dark:text-white">
                  Active category
                </span>
              </label>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[#E7E0D4] px-4 py-3 text-sm font-semibold text-[#29251F] hover:bg-[#F7F3EA] disabled:opacity-50 dark:border-[#383A42] dark:text-white dark:hover:bg-[#292B30]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-[#29251F] px-4 py-3 text-sm font-semibold text-white hover:bg-[#494238] disabled:opacity-50 dark:bg-[#E5E7EB] dark:text-[#101014]"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
