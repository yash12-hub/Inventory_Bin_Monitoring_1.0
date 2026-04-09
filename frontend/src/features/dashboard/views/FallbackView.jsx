export default function FallbackView({ menuItems, activeView }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <h3 className="text-base font-semibold text-slate-800">{menuItems.find((item) => item.key === activeView)?.name}</h3>
      <p className="mt-2 text-sm text-slate-500">This section is ready for the next phase. `Dashboard`, `View Inventory`, `Add Items`, and `Move Out Items` are interactive now.</p>
    </section>
  )
}
