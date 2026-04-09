import { Suspense } from 'react'
import { ChevronSortIcon, ReorderSmallIcon } from '../DashboardIcons'

export default function DashboardHomeView({
  dashboardCards,
  handleDashboardCardClick,
  LazyWeeklyStockChart,
  weeklyInventory,
  yAxisTicks,
  weeklyMovedInInventory,
  lowStockSectionRef,
  showLowStockFilters,
  hasLowStockFiltersActive,
  clearLowStockFilters,
  setShowLowStockFilters,
  lowStockFilterBrand,
  setLowStockFilterBrand,
  brandNames,
  lowStockFilterCategory,
  setLowStockFilterCategory,
  categoryOptions,
  lowStockSearchTerm,
  setLowStockSearchTerm,
  lowStockSortBy,
  setLowStockSortBy,
  filteredLowStockRows,
  binAnalytics,
  canManageInventory,
  showActionState,
  resetActionState,
  navigateToView,
  setAddMode,
  setAddItemType,
  setAddForm,
}) {
  return (
    <>
      <section className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.12fr_1.88fr]">
        <div className="grid grid-cols-3 gap-3">
          {dashboardCards.map((card) => {
            const Icon = card.icon
            return (
              <article
                key={card.title}
                onClick={() => handleDashboardCardClick(card.title)}
                className={`cursor-pointer rounded-2xl border p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 ${card.cardClass ?? 'border-slate-200 bg-white'}`}
              >
                <div className={`mb-4 grid h-10 w-10 place-items-center rounded-full ${card.iconTone}`}>
                  <Icon />
                </div>
                <h3 className="text-xl font-bold tracking-tight text-slate-800">{card.value}</h3>
                <p className="mt-1 text-xs font-semibold text-slate-500">{card.title}</p>
                {card.subtitle && (
                  <p className="mt-1 text-[11px] text-slate-400">{card.subtitle}</p>
                )}
              </article>
            )
          })}
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
          <h3 className="mb-3 text-sm font-semibold text-slate-700">Weekly Stock Moved Out</h3>
          <div className="h-[240px]">
            <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
              <LazyWeeklyStockChart weeklyInventory={weeklyInventory} yAxisTicks={yAxisTicks} />
            </Suspense>
          </div>
          <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">Weekly Stock Moved In</h3>
          <div className="h-[220px]">
            <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
              <LazyWeeklyStockChart weeklyInventory={weeklyMovedInInventory} yAxisTicks={yAxisTicks} />
            </Suspense>
          </div>
        </article>
      </section>

      <section ref={lowStockSectionRef} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Low Stock Items</h3>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50">
              See All
            </button>
            <button
              onClick={() => {
                if (showLowStockFilters || hasLowStockFiltersActive) {
                  clearLowStockFilters()
                  return
                }
                setShowLowStockFilters(true)
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              {showLowStockFilters || hasLowStockFiltersActive ? 'Remove Filters' : 'Filter / Sort'}
            </button>
          </div>
        </div>

        {showLowStockFilters && (
          <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-4">
            <select
              value={lowStockFilterBrand}
              onChange={(event) => setLowStockFilterBrand(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="all">All Brands</option>
              {brandNames.map((brandName) => (
                <option key={brandName} value={brandName}>
                  {brandName}
                </option>
              ))}
            </select>

            <select
              value={lowStockFilterCategory}
              onChange={(event) => setLowStockFilterCategory(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((categoryName) => (
                <option key={categoryName} value={categoryName}>
                  {categoryName}
                </option>
              ))}
            </select>

            <input
              value={lowStockSearchTerm}
              onChange={(event) => setLowStockSearchTerm(event.target.value)}
              placeholder="Search series"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />

            <select
              value={lowStockSortBy}
              onChange={(event) => setLowStockSortBy(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="severity">Sort by Shortage % (High to Low)</option>
              <option value="severity-asc">Sort by Shortage % (Low to High)</option>
              <option value="qty-asc">Quantity: Low to High</option>
              <option value="qty-desc">Quantity: High to Low</option>
            </select>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                {[
                  'Item Name',
                  'Brand',
                  'Category',
                  'Current Quantity',
                  'Min Quantity',
                  'Bin Address',
                  'Status',
                  'Action',
                ].map((header) => (
                  <th key={header} className="px-3 py-3 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      {header}
                      {['Item Name', 'Brand', 'Category', 'Current Quantity', 'Min Quantity', 'Status'].includes(header) && (
                        <ChevronSortIcon />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm text-slate-600">
              {filteredLowStockRows.map((row) => (
                <tr key={row.itemName} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60">
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className={`h-7 w-7 rounded-full ${row.color}`} />
                      <span className="font-medium text-slate-700">{row.itemName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">{row.brand}</td>
                  <td className="px-3 py-3.5">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500">
                      {row.category}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 font-medium text-slate-700">{row.quantity}</td>
                  <td className="px-3 py-3.5">{row.minQuantity}</td>
                  <td className="px-3 py-3.5 text-xs text-slate-500">
                    {(binAnalytics.addressesBySeries.get(`${row.brand}::${row.itemName}`) ?? [])
                      .map((entry) => `${entry.address} (${entry.units})`)
                      .join(', ') || 'Not allocated'}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="mb-1 text-[11px] text-slate-500">
                      Shortage: {row.shortagePercent.toFixed(1)}%
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                        row.status === 'Out of Stock'
                          ? 'border-rose-300 bg-rose-50 text-rose-700'
                          : 'border-amber-300 bg-amber-50 text-amber-700'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <button
                      onClick={() => {
                        if (!canManageInventory) {
                          showActionState('Guest mode is read-only. Sign in with an account for full access.', true)
                          return
                        }
                        resetActionState()
                        navigateToView('add-items')
                        setAddMode('item')
                        setAddItemType('existing-series')
                        setAddForm({
                          brand: row.brand,
                          series: row.itemName,
                          category: row.category,
                          customCategory: '',
                          quantity: '',
                          minQty: '',
                          price: '1',
                        })
                      }}
                      disabled={!canManageInventory}
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-600"
                    >
                      <ReorderSmallIcon />
                      Take Action
                    </button>
                  </td>
                </tr>
              ))}
              {filteredLowStockRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-sm text-slate-400">
                    No low-stock rows match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
