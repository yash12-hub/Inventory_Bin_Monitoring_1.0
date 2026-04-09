export default function AddItemsView({
  addMode,
  setAddMode,
  resetActionState,
  addItemType,
  setAddItemType,
  setAddForm,
  addForm,
  brandNames,
  getCategoryForSeries,
  getSeriesForBrand,
  categoryOptions,
  getCategoriesForBrand,
  selectedAddSeriesInfo,
  handleAddExistingSeriesStock,
  handleAddNewSeriesToBrand,
  canManageInventory,
  actionError,
  actionMessage,
  newBrandForm,
  setNewBrandForm,
  handleCreateBrand,
  shelfCapacityWarning,
  handleCapacityConfirmFit,
  handleCapacityConfirmProceed,
  handleCapacityCancel,
  lastAddedInfo,
  setLastAddedInfo,
  binAnalytics,
  navigateToView,
  jumpToShelf,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <h3 className="text-base font-semibold text-slate-800">Add Inventory</h3>
      <p className="mt-1 text-sm text-slate-500">Choose whether to add stock/series under an existing brand or create a completely new brand.</p>

      <div className="mt-4 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        <button
          onClick={() => {
            setAddMode('item')
            resetActionState()
          }}
          className={`rounded-md px-3 py-1.5 text-sm ${
            addMode === 'item' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
          }`}
        >
          Add Items
        </button>
        <button
          onClick={() => {
            setAddMode('brand')
            resetActionState()
          }}
          className={`rounded-md px-3 py-1.5 text-sm ${
            addMode === 'brand' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
          }`}
        >
          Add Brand
        </button>
      </div>

      {addMode === 'item' && (
        <div className="mt-5 space-y-4">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              onClick={() => {
                setAddItemType('existing-series')
                setAddForm((previous) => ({ ...previous, series: '', category: '', quantity: '' }))
                resetActionState()
              }}
              className={`rounded-md px-3 py-1.5 text-xs ${
                addItemType === 'existing-series' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Add Stock to Existing Series
            </button>
            <button
              onClick={() => {
                setAddItemType('new-series')
                setAddForm((previous) => ({ ...previous, series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' }))
                resetActionState()
              }}
              className={`rounded-md px-3 py-1.5 text-xs ${
                addItemType === 'new-series' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Add New Series in Existing Brand
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <select
              value={addForm.brand}
              onChange={(event) =>
                setAddForm({ brand: event.target.value, series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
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

            {addItemType === 'existing-series' ? (
              <select
                value={addForm.series}
                onChange={(event) => {
                  const selectedSeriesName = event.target.value
                  setAddForm((previous) => ({
                    ...previous,
                    series: selectedSeriesName,
                    category: getCategoryForSeries(previous.brand, selectedSeriesName),
                  }))
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                disabled={!addForm.brand}
              >
                <option value="">Select Series</option>
                {getSeriesForBrand(addForm.brand).map((seriesName) => (
                  <option key={seriesName} value={seriesName}>
                    {seriesName}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={addForm.series}
                onChange={(event) =>
                  setAddForm((previous) => ({ ...previous, series: event.target.value }))
                }
                placeholder="New Series Name"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            )}

            {addItemType === 'new-series' ? (
              <select
                value={addForm.category}
                onChange={(event) =>
                  setAddForm((previous) => ({ ...previous, category: event.target.value }))
                }
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">Select Category</option>
                {categoryOptions.map((categoryName) => (
                  <option key={categoryName} value={categoryName}>
                    {categoryName}
                  </option>
                ))}
                <option value="__custom__">+ Add New Category</option>
              </select>
            ) : (
              <select
                value={addForm.category}
                onChange={(event) =>
                  setAddForm((previous) => ({ ...previous, category: event.target.value }))
                }
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                disabled={!addForm.brand}
              >
                <option value="">Series Category</option>
                {getCategoriesForBrand(addForm.brand).map((categoryName) => (
                  <option key={categoryName} value={categoryName}>
                    {categoryName}
                  </option>
                ))}
              </select>
            )}

            {addItemType === 'new-series' && addForm.category === '__custom__' && (
              <input
                value={addForm.customCategory}
                onChange={(event) =>
                  setAddForm((previous) => ({ ...previous, customCategory: event.target.value }))
                }
                placeholder="Custom Category"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            )}

            <input
              type="number"
              min="1"
              value={addForm.quantity}
              onChange={(event) =>
                setAddForm((previous) => ({ ...previous, quantity: event.target.value }))
              }
              placeholder="Quantity"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />

            {addItemType === 'new-series' && (
              <>
                <input
                  type="number"
                  min="0"
                  value={addForm.minQty}
                  onChange={(event) =>
                    setAddForm((previous) => ({ ...previous, minQty: event.target.value }))
                  }
                  placeholder="Min Quantity"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </>
            )}
          </div>

          <button
            onClick={addItemType === 'existing-series' ? handleAddExistingSeriesStock : handleAddNewSeriesToBrand}
            disabled={!canManageInventory}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            {addItemType === 'existing-series' ? 'Add Stock' : 'Create Series & Add Stock'}
          </button>

          {addItemType === 'existing-series' && selectedAddSeriesInfo && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs text-emerald-800">
              <p className="font-semibold">{selectedAddSeriesInfo.brand} • {selectedAddSeriesInfo.series} ({selectedAddSeriesInfo.category})</p>
              <p className="mt-1">Current Stock: {selectedAddSeriesInfo.stock} • Minimum Qty: {selectedAddSeriesInfo.minQty}</p>
            </div>
          )}
        </div>
      )}

      {addMode === 'brand' && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              value={newBrandForm.brand}
              onChange={(event) =>
                setNewBrandForm((previous) => ({ ...previous, brand: event.target.value }))
              }
              placeholder="Brand Name"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              value={newBrandForm.series}
              onChange={(event) =>
                setNewBrandForm((previous) => ({ ...previous, series: event.target.value }))
              }
              placeholder="Initial Series"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={newBrandForm.category}
              onChange={(event) =>
                setNewBrandForm((previous) => ({ ...previous, category: event.target.value }))
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Select Category</option>
              {categoryOptions.map((categoryName) => (
                <option key={categoryName} value={categoryName}>
                  {categoryName}
                </option>
              ))}
              <option value="__custom__">+ Add New Category</option>
            </select>
            <input
              type="number"
              min="1"
              value={newBrandForm.quantity}
              onChange={(event) =>
                setNewBrandForm((previous) => ({ ...previous, quantity: event.target.value }))
              }
              placeholder="Initial Stock"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            {newBrandForm.category === '__custom__' && (
              <input
                value={newBrandForm.customCategory}
                onChange={(event) =>
                  setNewBrandForm((previous) => ({ ...previous, customCategory: event.target.value }))
                }
                placeholder="Custom Category"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            )}
            <input
              type="number"
              min="0"
              value={newBrandForm.minQty}
              onChange={(event) =>
                setNewBrandForm((previous) => ({ ...previous, minQty: event.target.value }))
              }
              placeholder="Min Quantity"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <button
            onClick={handleCreateBrand}
            disabled={!canManageInventory}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            Create Brand
          </button>
        </div>
      )}

      {shelfCapacityWarning && (
        <div className="mt-4 rounded-xl border-2 border-amber-300 bg-amber-50 p-4 shadow-md">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-2xl">⚠️</span>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-amber-900">Shelf Capacity Warning</h4>
              <p className="mt-1 text-sm text-amber-800">
                <span className="font-semibold">{shelfCapacityWarning.brandName}</span>'s current shelf(s) only have{' '}
                <span className="font-bold">{shelfCapacityWarning.available.toLocaleString()}</span> free units, but you're trying to add{' '}
                <span className="font-bold">{shelfCapacityWarning.requested.toLocaleString()}</span> units.
              </p>
              <p className="mt-2 text-xs text-amber-700">
                Each shelf holds 10 rows × 1,000 units = 10,000 max. Choose how to proceed:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {shelfCapacityWarning.available > 0 && (
                  <button
                    onClick={handleCapacityConfirmFit}
                    className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                  >
                    Add only {shelfCapacityWarning.available.toLocaleString()} units (fit current shelf)
                  </button>
                )}
                {shelfCapacityWarning.canExpand && (
                  <button
                    onClick={handleCapacityConfirmProceed}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    Add all {shelfCapacityWarning.requested.toLocaleString()} units (auto-assign new shelf)
                  </button>
                )}
                <button
                  onClick={handleCapacityCancel}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {actionError && (
        <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{actionError}</p>
      )}
      {actionMessage && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
          <p className="text-sm text-emerald-700">{actionMessage}</p>
          {lastAddedInfo && binAnalytics?.addressesBySeries && (() => {
            const addresses = binAnalytics.addressesBySeries.get(`${lastAddedInfo.brand}::${lastAddedInfo.series}`) ?? []
            if (addresses.length === 0) return null
            return (
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <span className="text-xs text-emerald-600">Stored at:</span>
                {addresses.map((entry) => {
                  const shelfNum = Number(entry.address.match(/S(\d+)/)?.[1])
                  return (
                    <button
                      key={entry.address}
                      onClick={() => {
                        setLastAddedInfo(null)
                        navigateToView('bins')
                        setTimeout(() => jumpToShelf(shelfNum), 150)
                      }}
                      className="rounded border border-emerald-300 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      {entry.address} ({entry.units.toLocaleString()})
                    </button>
                  )
                })}
              </div>
            )
          })()}
        </div>
      )}
    </section>
  )
}
