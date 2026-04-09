export default function EditAutoOrderView({
  inventoryData,
  getEditDraft,
  updateEditDraft,
  saveEditDraft,
  canManageInventory,
  resetEditDraft,
  actionError,
  actionMessage,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <h3 className="text-base font-semibold text-slate-800">Edit / Auto Order</h3>
      <p className="mt-1 text-sm text-slate-500">Edit minimum quantity and configure automatic replenishment per series.</p>

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm text-slate-600">
          <thead>
            <tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
              <th className="px-3 py-2.5">Brand</th>
              <th className="px-3 py-2.5">Series</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Stock</th>
              <th className="px-3 py-2.5">Min Qty</th>
              <th className="px-3 py-2.5">Auto Order</th>
              <th className="px-3 py-2.5">Auto Qty</th>
              <th className="px-3 py-2.5">Save</th>
            </tr>
          </thead>
          <tbody>
            {inventoryData.flatMap((brandItem) =>
              brandItem.models.map((model) => {
                const rowModel = { ...model, brand: brandItem.brand }
                const draft = getEditDraft(rowModel)
                return (
                  <tr key={`${brandItem.brand}-${model.name}`} className="border-b border-slate-100 last:border-b-0">
                    <td className="px-3 py-2.5">{brandItem.brand}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-700">{model.name}</td>
                    <td className="px-3 py-2.5">{model.category}</td>
                    <td className="px-3 py-2.5">{model.stock}</td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min="0"
                        value={draft.minQty}
                        onChange={(event) => updateEditDraft(rowModel, 'minQty', event.target.value)}
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <label className="inline-flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={draft.autoOrderEnabled}
                          onChange={(event) => updateEditDraft(rowModel, 'autoOrderEnabled', event.target.checked)}
                        />
                        {draft.autoOrderEnabled ? 'On' : 'Off'}
                      </label>
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min="0"
                        disabled={!draft.autoOrderEnabled}
                        value={draft.autoOrderQty}
                        onChange={(event) => updateEditDraft(rowModel, 'autoOrderQty', event.target.value)}
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-sm disabled:cursor-not-allowed disabled:bg-slate-100"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveEditDraft(rowModel)}
                          disabled={!canManageInventory}
                          className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => resetEditDraft(rowModel)}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              }),
            )}
          </tbody>
        </table>
      </div>

      {actionError && (
        <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{actionError}</p>
      )}
      {actionMessage && (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{actionMessage}</p>
      )}
    </section>
  )
}
