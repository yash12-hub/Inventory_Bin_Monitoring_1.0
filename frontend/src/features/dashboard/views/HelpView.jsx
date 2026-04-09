export default function HelpView() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <h3 className="text-base font-semibold text-slate-800">Help Center</h3>
      <p className="mt-1 text-sm text-slate-500">Operational guidance for daily warehouse and inventory workflows.</p>
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">How shortage severity works</p>
          <p className="mt-2 text-xs text-slate-500">Severity is calculated as ((min quantity - current stock) / min quantity) × 100. Higher percentages are prioritized first.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Bin tracking workflow</p>
          <p className="mt-2 text-xs text-slate-500">Open Bin Layout → click a shelf tile → inspect all 10 rows with exact used/free units and item assignments.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Account and access</p>
          <p className="mt-2 text-xs text-slate-500">Use Profile & Security to edit name, designation, email, and password or remove a profile from this device.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Support contact</p>
          <p className="mt-2 text-xs text-slate-500">Team A Internal Support • inventory-support@teama.local</p>
          <p className="text-xs text-slate-500">Escalation SLA: 1 business day</p>
        </article>
      </div>
    </section>
  )
}
