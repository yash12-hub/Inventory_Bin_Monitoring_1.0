export default function BinsView({
  TOTAL_SHELVES,
  ROWS_PER_SHELF,
  ROW_CAPACITY,
  binAnalytics,
  binSearchTerm,
  setBinSearchTerm,
  matchingShelfNumbers,
  jumpToShelf,
  selectedShelfNumber,
  selectedShelfDetails,
  selectedShelfStats,
  shelfRowDetailsRef,
  navigateToView,
  setSelectedBrand,
}) {
  return (
    <>
      <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
        <h3 className="text-base font-semibold text-slate-800">Bin Space Overview</h3>
        <p className="mt-1 text-sm text-slate-500">Warehouse model: {TOTAL_SHELVES} shelves × {ROWS_PER_SHELF} rows each × {ROW_CAPACITY.toLocaleString()} units per row.</p>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-xs text-slate-500">Total Capacity</p>
            <p className="text-sm font-semibold text-slate-700">{binAnalytics.totalCapacity.toLocaleString()} units</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-xs text-slate-500">Used Units</p>
            <p className="text-sm font-semibold text-slate-700">{binAnalytics.usedUnits.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-xs text-slate-500">Free Units</p>
            <p className="text-sm font-semibold text-slate-700">{binAnalytics.freeUnits.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-xs text-slate-500">Occupancy</p>
            <p className="text-sm font-semibold text-slate-700">{binAnalytics.occupancyPercent.toFixed(1)}%</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
        <h3 className="text-sm font-semibold text-slate-700">Shelf Occupancy Map</h3>
        <p className="mt-1 text-xs text-slate-500">Each tile is one shelf. Click a shelf to inspect all 10 rows and exact assignments.</p>
        <div className="mt-3 flex items-center gap-2">
          <input
            value={binSearchTerm}
            onChange={(event) => setBinSearchTerm(event.target.value)}
            placeholder="Search shelf, brand, address, or series (e.g. S01, Redmi, S01R04)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />
          <button
            onClick={() => {
              if (matchingShelfNumbers.length > 0) {
                jumpToShelf(matchingShelfNumbers[0])
              }
            }}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Go
          </button>
        </div>
        {binSearchTerm.trim() !== '' && (
          <p className="mt-2 text-[11px] text-slate-500">
            {matchingShelfNumbers.length > 0
              ? `${matchingShelfNumbers.length} shelf match(es) highlighted.`
              : 'No shelf matches found.'}
          </p>
        )}
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
          {binAnalytics.shelfSummaries.map((shelf) => {
            const ratio = shelf.usedRows / ROWS_PER_SHELF
            const tone = ratio === 0
              ? 'bg-slate-100 text-slate-500'
              : ratio < 0.4
                ? 'bg-emerald-100 text-emerald-800'
                : ratio < 0.8
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'

            const isSelected = selectedShelfNumber === shelf.shelf
            const isSearchMatch = matchingShelfNumbers.includes(shelf.shelf)

            return (
              <button
                key={shelf.shelf}
                onClick={() => jumpToShelf(shelf.shelf)}
                className={`rounded-lg border p-2 text-left transition hover:-translate-y-0.5 ${tone} ${isSelected ? 'ring-2 ring-emerald-400 border-emerald-300' : 'border-slate-200'} ${isSearchMatch ? 'outline outline-2 outline-offset-1 outline-indigo-300' : ''}`}
              >
                <p className="text-[11px] font-semibold">S{String(shelf.shelf).padStart(2, '0')}</p>
                <p className="text-[10px]">Rows: {shelf.usedRows}/{ROWS_PER_SHELF}</p>
                <p className="mt-1 text-[10px]">{shelf.topBrand ? shelf.topBrand : 'Unassigned'}</p>
              </button>
            )
          })}
        </div>
      </section>

      {selectedShelfDetails && (
        <section ref={shelfRowDetailsRef} className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-700">
              Shelf S{String(selectedShelfDetails.shelf).padStart(2, '0')} — {selectedShelfDetails.rows.find((r) => r.brandName)?.brandName ?? 'Unassigned'}
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span>Rows: <span className="font-semibold text-slate-700">{selectedShelfStats.usedRows}/{ROWS_PER_SHELF}</span> used</span>
              <span>Capacity: <span className="font-semibold text-slate-700">{ROW_CAPACITY.toLocaleString()}</span>/row</span>
            </div>
          </div>

          {/* ── Row header ──────────────────────────────────────────── */}
          <div className="mt-4 hidden items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:grid" style={{ gridTemplateColumns: '80px 1fr 200px 80px 80px' }}>
            <span>Address</span>
            <span>Product</span>
            <span>Occupancy</span>
            <span className="text-right">Used</span>
            <span className="text-right">Free</span>
          </div>

          {/* ── Row strips — one per physical shelf row ──────────── */}
          <div className="mt-1 space-y-1">
            {selectedShelfDetails.rows.map((row) => {
              const isEmpty = !row.seriesName
              const barColor = row.occupancyPercent >= 90 ? 'bg-rose-500' : row.occupancyPercent >= 50 ? 'bg-amber-500' : 'bg-emerald-500'

              return (
                <div
                  key={row.address}
                  className={`items-center gap-2 rounded-lg border px-3 py-2.5 transition ${isEmpty ? 'border-slate-100 bg-slate-50/50' : 'border-slate-200 bg-white'} sm:grid`}
                  style={{ gridTemplateColumns: '80px 1fr 200px 80px 80px' }}
                >
                  {/* Address */}
                  <p className={`text-xs font-semibold ${isEmpty ? 'text-slate-400' : 'text-slate-700'}`}>
                    {row.address}
                  </p>

                  {/* Product — clickable to view brand inventory */}
                  {row.seriesName ? (
                    <button
                      onClick={() => {
                        setSelectedBrand(row.brandName)
                        navigateToView('inventory')
                      }}
                      className="text-left text-xs text-indigo-600 hover:text-indigo-800 hover:underline"
                    >
                      {row.brandName} • {row.seriesName} ({row.category})
                    </button>
                  ) : (
                    <p className="text-xs italic text-slate-400">— empty —</p>
                  )}

                  {/* Progress bar */}
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-full rounded-full bg-slate-200">
                      <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${Math.min(row.occupancyPercent, 100)}%` }} />
                    </div>
                    <span className={`w-12 text-right text-[11px] font-medium ${isEmpty ? 'text-slate-400' : 'text-slate-600'}`}>{row.occupancyPercent.toFixed(1)}%</span>
                  </div>

                  {/* Used */}
                  <p className={`text-right text-xs ${isEmpty ? 'text-slate-400' : 'font-semibold text-slate-700'}`}>
                    {row.usedUnits.toLocaleString()}
                  </p>

                  {/* Free */}
                  <p className={`text-right text-xs ${isEmpty ? 'text-slate-400' : 'text-slate-600'}`}>
                    {row.freeUnits.toLocaleString()}
                  </p>

                </div>
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}
