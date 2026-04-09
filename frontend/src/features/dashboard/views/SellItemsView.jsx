export default function SellItemsView({
  sellMode,
  setSellMode,
  resetActionState,
  deleteTarget,
  setDeleteTarget,
  sellForm,
  setSellForm,
  brandNames,
  getSeriesForBrand,
  handleSellStock,
  canManageInventory,
  selectedSellSeriesInfo,
  deleteSeriesForm,
  setDeleteSeriesForm,
  handleDeleteSeries,
  deleteBrandForm,
  setDeleteBrandForm,
  handleDeleteBrand,
  actionError,
  actionMessage,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <h3 className="text-base font-semibold text-slate-800">Move Out & Delete Operations</h3>
      <p className="mt-1 text-sm text-slate-500">Move out inventory units safely, or delete a series/brand with explicit confirmation.</p>

      <div className="mt-4 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        <button
          onClick={() => {
            setSellMode('sell-stock')
            resetActionState()
          }}
          className={`rounded-md px-3 py-1.5 text-sm ${
            sellMode === 'sell-stock' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
          }`}
        >
          Move Out Stock
        </button>
        <button
          onClick={() => {
            setSellMode('delete')
            resetActionState()
          }}
          className={`rounded-md px-3 py-1.5 text-sm ${
            sellMode === 'delete' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
          }`}
        >
          Delete
        </button>
      </div>

      {sellMode === 'sell-stock' && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <select
              value={sellForm.brand}
              onChange={(event) =>
                setSellForm({ brand: event.target.value, series: '', quantity: '' })
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select Brand</option>
              {brandNames.map((brandName) => (
                <option key={brandName} value={brandName}>
                  {brandName}
                </option>
              ))}
            </select>

            <select
              value={sellForm.series}
              onChange={(event) =>
                setSellForm((previous) => ({ ...previous, series: event.target.value }))
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              disabled={!sellForm.brand}
            >
              <option value="">Select Series</option>
              {getSeriesForBrand(sellForm.brand).map((seriesName) => (
                <option key={seriesName} value={seriesName}>
                  {seriesName}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              value={sellForm.quantity}
              onChange={(event) =>
                setSellForm((previous) => ({ ...previous, quantity: event.target.value }))
              }
              placeholder="Moved Out Quantity"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <button
            onClick={handleSellStock}
            disabled={!canManageInventory}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-amber-300"
          >
            Move Out Stock
          </button>

          {selectedSellSeriesInfo && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs text-emerald-800">
              <p className="font-semibold">{selectedSellSeriesInfo.brand} • {selectedSellSeriesInfo.series} ({selectedSellSeriesInfo.category})</p>
              <p className="mt-1">Current Stock: {selectedSellSeriesInfo.stock} • Minimum Qty: {selectedSellSeriesInfo.minQty}</p>
            </div>
          )}
        </div>
      )}

      {sellMode === 'delete' && (
        <div className="mt-5 space-y-4">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              onClick={() => {
                setDeleteTarget('series')
                resetActionState()
              }}
              className={`rounded-md px-3 py-1.5 text-xs ${
                deleteTarget === 'series' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Delete Series
            </button>
            <button
              onClick={() => {
                setDeleteTarget('brand')
                resetActionState()
              }}
              className={`rounded-md px-3 py-1.5 text-xs ${
                deleteTarget === 'brand' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Delete Brand
            </button>
          </div>

          {deleteTarget === 'series' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <select
                  value={deleteSeriesForm.brand}
                  onChange={(event) =>
                    setDeleteSeriesForm({ brand: event.target.value, series: '', confirmText: '' })
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Select Brand</option>
                  {brandNames.map((brandName) => (
                    <option key={brandName} value={brandName}>
                      {brandName}
                    </option>
                  ))}
                </select>

                <select
                  value={deleteSeriesForm.series}
                  onChange={(event) =>
                    setDeleteSeriesForm((previous) => ({ ...previous, series: event.target.value }))
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  disabled={!deleteSeriesForm.brand}
                >
                  <option value="">Select Series</option>
                  {getSeriesForBrand(deleteSeriesForm.brand).map((seriesName) => (
                    <option key={seriesName} value={seriesName}>
                      {seriesName}
                    </option>
                  ))}
                </select>

                <input
                  value={deleteSeriesForm.confirmText}
                  onChange={(event) =>
                    setDeleteSeriesForm((previous) => ({ ...previous, confirmText: event.target.value }))
                  }
                  placeholder="Type DELETE"
                  className="rounded-lg border border-rose-200 px-3 py-2 text-sm"
                />
              </div>

              <button
                onClick={handleDeleteSeries}
                disabled={!canManageInventory}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-rose-300"
              >
                Confirm Delete Series
              </button>
            </div>
          )}

          {deleteTarget === 'brand' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <select
                  value={deleteBrandForm.brand}
                  onChange={(event) =>
                    setDeleteBrandForm((previous) => ({ ...previous, brand: event.target.value }))
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Select Brand</option>
                  {brandNames.map((brandName) => (
                    <option key={brandName} value={brandName}>
                      {brandName}
                    </option>
                  ))}
                </select>

                <input
                  value={deleteBrandForm.confirmText}
                  onChange={(event) =>
                    setDeleteBrandForm((previous) => ({ ...previous, confirmText: event.target.value }))
                  }
                  placeholder="Type DELETE"
                  className="rounded-lg border border-rose-200 px-3 py-2 text-sm"
                />
              </div>

              <button
                onClick={handleDeleteBrand}
                disabled={!canManageInventory}
                className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-rose-300"
              >
                Confirm Delete Brand
              </button>
            </div>
          )}
        </div>
      )}

      {actionError && (
        <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{actionError}</p>
      )}
      {actionMessage && (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{actionMessage}</p>
      )}
    </section>
  )
}
