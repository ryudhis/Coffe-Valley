import { useEffect, useState } from 'react'
import { beansAPI, type DailyBeanDetail } from '../api/client'

export default function Home() {
  const [bean, setBean] = useState<DailyBeanDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    beansAPI.getDaily()
      .then(res => setBean(res.data.bean))
      .catch(() => setBean(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-coffee-200 rounded-lg" />
        <div className="h-56 bg-coffee-200 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-coffee-900 tracking-tight">Dashboard</h1>
        <p className="text-coffee-500 mt-1 text-sm">Welcome back to Coffee Valley</p>
      </div>

      {bean ? (
        <div className="rounded-xl border border-coffee-200 bg-white overflow-hidden shadow-sm">
          <div className="h-1 bg-coffee-700" />
          <div className="p-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-coffee-100 border border-coffee-200 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-coffee-600" />
              <span className="text-xs font-semibold text-coffee-700 tracking-wide uppercase">
                Bean of the Day
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <h2 className="text-3xl font-bold text-coffee-900 leading-tight">
                  {bean.name}
                </h2>
                <p className="text-coffee-500 leading-relaxed">
                  {bean.description}
                </p>
              </div>

              <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
                <span className="text-xs text-coffee-400 font-medium uppercase tracking-wider">Sale Price</span>
                <div className="text-4xl font-bold text-coffee-900">
                  <span className="text-xl text-coffee-400 mr-0.5">Rp</span>
                  {bean.sale_price.toLocaleString('id-ID')}
                </div>
                <div className="text-sm text-coffee-400 mt-0.5">
                  Harga normal: Rp {bean.price_per_unit.toLocaleString('id-ID')} / unit
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-coffee-100">
              <p className="text-sm text-coffee-400">
                Tanggal:{' '}
                <span className="text-coffee-600 font-medium">
                  {new Date(bean.featured_date).toLocaleDateString('id-ID', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-coffee-300 p-12 text-center bg-white">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-coffee-100 mb-4">
            <svg className="w-7 h-7 text-coffee-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-coffee-700">Belum ada Bean of the Day</h3>
          <p className="text-coffee-400 mt-1 text-sm">Kembali lagi nanti untuk melihat pilihan hari ini.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Featured Bean', value: bean?.name ?? '—', icon: '☕' },
          { label: 'Sale Price', value: bean ? `Rp ${bean.sale_price.toLocaleString('id-ID')}` : '—', icon: '💰' },
          { label: 'Regular Price', value: bean ? `Rp ${bean.price_per_unit.toLocaleString('id-ID')}` : '—', icon: '📊' },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className={`bg-white rounded-xl border border-coffee-200 p-5 shadow-sm hover:shadow-md transition-shadow duration-200 animate-fade-in-up animation-delay-${(i + 1) * 100}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{stat.icon}</span>
              <span className="text-xs font-medium text-coffee-400 uppercase tracking-wider">{stat.label}</span>
            </div>
            <p className="text-xl font-bold text-coffee-900">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
