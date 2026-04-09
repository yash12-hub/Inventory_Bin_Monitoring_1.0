import { Suspense } from 'react'

export default function InventoryView({
  brandSummaryCards,
  selectedBrand,
  setSelectedBrand,
  selectedBrandData,
  selectedBrandCategoryCount,
  selectedBrandTotalStock,
  selectedBrandSeriesCount,
  showInventoryFilters,
  hasInventoryFiltersActive,
  clearInventoryFilters,
  setShowInventoryFilters,
  inventoryFilterBrand,
  setInventoryFilterBrand,
  brandNames,
  inventoryFilterCategory,
  setInventoryFilterCategory,
  categoryOptions,
  inventoryFilterStatus,
  setInventoryFilterStatus,
  inventorySearchTerm,
  setInventorySearchTerm,
  inventorySortBy,
  setInventorySortBy,
  filteredInventoryBreakdownRows,
  inventoryBreakdownSectionRef,
  selectedBrandCategoryData,
  LazyCategoryStockBarChart,
  LazyStockSharePieChart,
  selectedBrandPieData,
  selectedBrandPieColors,
  navigateToView,
  jumpToShelf,
}) {
  return (
    <>
      <section className="mb-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-emerald-50/40 p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
        <h3 className="text-base font-semibold text-slate-800">View Inventory by Brand</h3>
        <p className="mt-1 text-xs text-slate-500">Select a brand to inspect categories, stock distribution, and model-level percentage share.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {brandSummaryCards.map((brandCard) => {
            const isSelected = selectedBrand === brandCard.brand
            return (
              <button
                key={brandCard.brand}
                onClick={() => setSelectedBrand((previous) => (previous === brandCard.brand ? 'all' : brandCard.brand))}
                className={`rounded-lg border px-3 py-2.5 text-left transition ${
                  isSelected
                    ? 'border-emerald-300 bg-emerald-50/80 shadow-[0_3px_10px_rgba(16,185,129,0.12)]'
                    : 'border-slate-200 bg-white/95 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">{brandCard.brand}</p>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {brandCard.totalStock} units
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                  <span>Categories: <span className="font-semibold text-slate-700">{brandCard.categories}</span></span>
                  <span>Series: <span className="font-semibold text-slate-700">{brandCard.totalSeries}</span></span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-800">{selectedBrandData.brand}, {selectedBrandCategoryCount} categories</h3>
            <p className="mt-1 text-xs text-slate-500">
              {selectedBrand === 'all'
                ? 'Showing total inventory data across all brands by default.'
                : 'Showing selected brand inventory analytics and stock distribution.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              Total Stock: {selectedBrandTotalStock}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              Total Series: {selectedBrandSeriesCount}
            </span>
            {selectedBrand !== 'all' && (
              <button
                onClick={() => setSelectedBrand('all')}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Show Total Inventory
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
          <h3 className="text-sm font-semibold text-slate-700">{selectedBrandData.brand} Category Stock</h3>
          <p className="mt-1 text-xs text-slate-500">Interactive bar chart showing total stock per category.</p>
          <div className="mt-3 h-[300px]">
            <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
              <LazyCategoryStockBarChart data={selectedBrandCategoryData} />
            </Suspense>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
          <h3 className="text-sm font-semibold text-slate-700">
            {selectedBrand === 'all' ? 'All Brands Stock Share' : `${selectedBrandData.brand} Series Share`}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {selectedBrand === 'all'
              ? `Pie chart of brand contribution to total inventory (${selectedBrandTotalStock} units).`
              : `Pie chart of series contribution to ${selectedBrandData.brand} stock (${selectedBrandTotalStock} units).`}
          </p>
          <div className="mt-3 h-[300px]">
            <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
              <LazyStockSharePieChart
                selectedBrandPieData={selectedBrandPieData}
                selectedBrandPieColors={selectedBrandPieColors}
                selectedBrandTotalStock={selectedBrandTotalStock}
              />
            </Suspense>
          </div>
        </article>
      </section>

      <section ref={inventoryBreakdownSectionRef} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">{selectedBrandData.brand} Series Inventory Breakdown</h3>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Total: {selectedBrandTotalStock} units</span>
            <button
              onClick={() => {
                if (showInventoryFilters || hasInventoryFiltersActive) {
                  clearInventoryFilters()
                  return
                }
                setShowInventoryFilters(true)
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              {showInventoryFilters || hasInventoryFiltersActive ? 'Remove Filters' : 'Filter / Sort'}
            </button>
          </div>
        </div>

        {showInventoryFilters && (
          <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-4">
            <select
              value={inventoryFilterBrand}
              onChange={(event) => setInventoryFilterBrand(event.target.value)}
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
              value={inventoryFilterCategory}
              onChange={(event) => setInventoryFilterCategory(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((categoryName) => (
                <option key={categoryName} value={categoryName}>
                  {categoryName}
                </option>
              ))}
            </select>

            <select
              value={inventoryFilterStatus}
              onChange={(event) => setInventoryFilterStatus(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="all">All Status</option>
              <option value="Healthy">Healthy</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

            <input
              value={inventorySearchTerm}
              onChange={(event) => setInventorySearchTerm(event.target.value)}
              placeholder="Search series"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />

            <select
              value={inventorySortBy}
              onChange={(event) => setInventorySortBy(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="share-desc">Share: High to Low</option>
              <option value="share-asc">Share: Low to High</option>
              <option value="stock-asc">Stock: Low to High</option>
              <option value="stock-desc">Stock: High to Low</option>
            </select>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-600">
            <thead>
              <tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                <th className="px-3 py-2.5">Brand</th>
                <th className="px-3 py-2.5">Series</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Address</th>
                <th className="px-3 py-2.5">Stock Units</th>
                <th className="px-3 py-2.5">Min Qty</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Share</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventoryBreakdownRows.map((model) => {
                const share = model.shareValue.toFixed(1)
                return (
                  <tr key={model.name} className="border-b border-slate-100 last:border-b-0">
                    <td className="px-3 py-2.5">{model.brand}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-700">{model.name}</td>
                    <td className="px-3 py-2.5">{model.category}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">
                      {model.addressRows && model.addressRows.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {model.addressRows.map((entry) => {
                            const shelfNum = Number(entry.address.match(/S(\d+)/)?.[1])
                            return (
                              <button
                                key={entry.address}
                                onClick={() => {
                                  navigateToView('bins')
                                  setTimeout(() => jumpToShelf(shelfNum), 150)
                                }}
                                className="rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700 hover:bg-indigo-100"
                              >
                                {entry.address} ({entry.units.toLocaleString()})
                              </button>
                            )
                          })}
                        </div>
                      ) : (
                        <span className="text-slate-400">Not allocated</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">{model.stock}</td>
                    <td className="px-3 py-2.5">{model.minQty}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          model.status === 'Out of Stock'
                            ? 'border-rose-300 bg-rose-50 text-rose-700'
                            : model.status === 'Low Stock'
                              ? 'border-amber-300 bg-amber-50 text-amber-700'
                              : 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {model.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">{share}%</td>
                  </tr>
                )
              })}
              {filteredInventoryBreakdownRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-sm text-slate-400">
                    No rows match your current filters.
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
