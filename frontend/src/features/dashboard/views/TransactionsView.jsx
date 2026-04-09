export default function TransactionsView({ transactions }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <h3 className="text-base font-semibold text-slate-800">Recent Transaction History</h3>
      <p className="mt-1 text-sm text-slate-500">Latest 100 entries are retained automatically. Older entries roll off as new actions come in.</p>

      <div className="mt-4 space-y-2">
        {transactions.length === 0 && (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-500">
            No transactions yet. Add or move out items to populate history.
          </p>
        )}

        {transactions.map((entry) => (
          <div key={entry.id} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-slate-700">
                {entry.type === 'move-out' ? 'Moved Out' : entry.type === 'add-stock' ? 'Stock Added' : entry.type === 'new-series' ? 'New Series Added' : entry.type === 'new-brand' ? 'New Brand Created' : entry.type === 'delete-series' ? 'Series Deleted' : entry.type === 'delete-brand' ? 'Brand Deleted' : 'Auto Ordered'}
              </p>
              <span className="text-xs text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span>
            </div>
            <p className="mt-1 text-slate-600">
              {entry.brand} • {entry.series} • {entry.category} • Qty: {entry.quantity}
              {entry.type === 'move-out' && ' • Bin movement recorded'}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
