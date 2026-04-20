import { useEffect, useState } from 'react'
import { beansAPI, type Bean } from '../api/client'

export default function Catalog() {
  const [beans, setBeans] = useState<Bean[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    beansAPI.getAll()
      .then(res => setBeans(res.data.beans))
      .catch(() => setBeans([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-coffee-900 tracking-tight">Coffee Catalog</h1>
          <p className="text-coffee-500 mt-1">Browse our complete selection of premium beans</p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-coffee-100 border border-coffee-200/80 text-sm">
          <span className="text-coffee-500">Total Beans: </span>
          <span className="font-semibold text-coffee-800">{beans.length}</span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-coffee-100 rounded-xl animate-shimmer" />
          ))}
        </div>
      ) : beans.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-coffee-300 p-12 text-center">
          <h3 className="text-lg font-semibold text-coffee-700">No Beans Found</h3>
          <p className="text-coffee-400 mt-1 text-sm">The catalog is currently empty.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-coffee-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" id="catalog-table">
              <thead>
                <tr className="border-b border-coffee-200/80 bg-coffee-50/50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">Bean Name</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">Description</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-coffee-500 uppercase tracking-wider">Price / Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-coffee-100">
                {beans.map((bean, i) => (
                  <tr
                    key={bean.bean_id}
                    className={`hover:bg-coffee-50/80 transition-colors duration-150 animate-fade-in-up`}
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-coffee-900">{bean.name}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-coffee-500 max-w-md">
                      <p className="line-clamp-2">{bean.description}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-accent-green/10 text-accent-green font-semibold text-sm">
                        Rp. {bean.price_per_unit.toLocaleString('id-ID')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
