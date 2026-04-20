import { useEffect, useState, type FormEvent } from 'react'
import { distributorsAPI, type Distributor, type DistributorInput } from '../api/client'

const emptyForm: DistributorInput = { name: '', city: '', state: '', country: '', phone: '', email: '' }

export default function Distributors() {
  const [distributors, setDistributors] = useState<Distributor[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'list' | 'add' | 'edit'>('list')
  const [editTarget, setEditTarget] = useState<Distributor | null>(null)
  const [form, setForm] = useState<DistributorInput>(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  const fetchDistributors = () => {
    setLoading(true)
    distributorsAPI.getAll()
      .then(res => setDistributors(res.data.distributors))
      .catch(() => setDistributors([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchDistributors() }, [])

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500)
      return () => clearTimeout(t)
    }
  }, [toast])

  const handleEdit = (d: Distributor) => {
    setEditTarget(d)
    setForm({ name: d.name, city: d.city, state: d.state, country: d.country, phone: d.phone, email: d.email })
    setView('edit')
  }

  const handleAdd = () => {
    setForm(emptyForm)
    setView('add')
  }

  const handleCancel = () => {
    setView('list')
    setEditTarget(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (view === 'add') {
        await distributorsAPI.create(form)
        setToast({ type: 'success', msg: 'Distributor added successfully!' })
      } else if (view === 'edit' && editTarget) {
        await distributorsAPI.update(editTarget.distributor_id, form)
        setToast({ type: 'success', msg: 'Distributor updated successfully!' })
      }
      fetchDistributors()
      handleCancel()
    } catch {
      setToast({ type: 'error', msg: 'Something went wrong. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  const updateField = (field: keyof DistributorInput, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {toast && (
        <div className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium animate-fade-in ${
          toast.type === 'success'
            ? 'bg-accent-green/90 text-white'
            : 'bg-accent-red/90 text-white'
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-coffee-900 tracking-tight">Distributors</h1>
          <p className="text-coffee-500 mt-1">Manage your coffee distribution partners</p>
        </div>
        {view === 'list' && (
          <button
            onClick={handleAdd}
            id="add-distributor-btn"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-coffee-700 to-coffee-800 text-white text-sm font-semibold shadow-md hover:shadow-lg hover:brightness-110 transition-all duration-200 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Distributor
          </button>
        )}
      </div>

      {(view === 'add' || view === 'edit') ? (
        <div className="bg-white rounded-2xl border border-coffee-200/80 p-6 md:p-8 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-coffee-900">
              {view === 'add' ? 'Add New Distributor' : `Edit: ${editTarget?.name}`}
            </h2>
            <button
              onClick={handleCancel}
              className="text-sm text-coffee-400 hover:text-coffee-700 transition-colors cursor-pointer"
            >
              ← Back to list
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {([
                { key: 'name' as const, label: 'Distributor Name', required: true },
                { key: 'city' as const, label: 'City' },
                { key: 'state' as const, label: 'State / Region' },
                { key: 'country' as const, label: 'Country' },
                { key: 'phone' as const, label: 'Phone', type: 'tel' },
                { key: 'email' as const, label: 'Email', type: 'email' },
              ]).map(field => (
                <div key={field.key}>
                  <label htmlFor={`dist-${field.key}`} className="block text-sm font-medium text-coffee-700 mb-1.5">
                    {field.label} {field.required && <span className="text-accent-red">*</span>}
                  </label>
                  <input
                    type={field.type ?? 'text'}
                    id={`dist-${field.key}`}
                    value={form[field.key]}
                    onChange={e => updateField(field.key, e.target.value)}
                    required={field.required}
                    className="w-full px-4 py-2.5 rounded-xl border border-coffee-200 bg-coffee-50/50 text-coffee-900 placeholder:text-coffee-400 focus:outline-none focus:ring-2 focus:ring-coffee-500/30 focus:border-coffee-500 transition-all text-sm"
                    placeholder={field.label}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-coffee-100">
              <button
                type="submit"
                disabled={submitting}
                id="dist-submit-btn"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-coffee-700 to-coffee-800 text-white text-sm font-semibold shadow-md hover:shadow-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              >
                {submitting ? 'Saving...' : view === 'add' ? 'Add Distributor' : 'Update Distributor'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2.5 rounded-xl border border-coffee-200 text-coffee-600 text-sm font-medium hover:bg-coffee-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-coffee-100 rounded-xl animate-shimmer" />
            ))}
          </div>
        ) : distributors.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-coffee-300 p-12 text-center">
            <h3 className="text-lg font-semibold text-coffee-700">No Distributors Yet</h3>
            <p className="text-coffee-400 mt-1 text-sm mb-4">Start by adding your first distribution partner.</p>
            <button
              onClick={handleAdd}
              className="px-5 py-2.5 rounded-xl bg-coffee-700 text-white text-sm font-semibold hover:bg-coffee-800 transition-colors cursor-pointer"
            >
              Add Distributor
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-coffee-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full" id="distributors-table">
                <thead>
                  <tr className="border-b border-coffee-200/80 bg-coffee-50/50">
                    <th className="text-left px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">Name</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">City</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">Country</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">Contact</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-coffee-100">
                  {distributors.map((d, i) => (
                    <tr
                      key={d.distributor_id}
                      className="hover:bg-coffee-50/80 transition-colors duration-150 animate-fade-in-up"
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-coffee-900">{d.name}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-coffee-600">{d.city || '—'}</td>
                      <td className="px-6 py-4 text-sm text-coffee-600">{d.country || '—'}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-coffee-500 space-y-0.5">
                          {d.email && <p>{d.email}</p>}
                          {d.phone && <p>{d.phone}</p>}
                          {!d.email && !d.phone && <p>—</p>}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleEdit(d)}
                          className="text-sm font-medium text-coffee-600 hover:text-accent-red transition-colors cursor-pointer"
                        >
                          [Edit]
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  )
}
