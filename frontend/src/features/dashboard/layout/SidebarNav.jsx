import { AuthIcon, LogoIcon, MenuIcon } from '../DashboardIcons'

export default function SidebarNav({
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  menuItems,
  generalItems,
  activeView,
  navigateToView,
  handleLogout,
}) {
  return (
    <aside className={`fixed left-0 top-0 flex h-screen flex-col border-r border-slate-200 bg-slate-50 py-5 transition-all ${isSidebarCollapsed ? 'w-20 px-3' : 'w-64 px-5'}`}>
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-slate-300 bg-white text-emerald-600">
            <LogoIcon />
          </div>
          {!isSidebarCollapsed && (
            <div>
              <p className="text-sm font-semibold text-slate-800">Team A</p>
              <p className="text-xs text-slate-400">Inventory Monitoring</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsSidebarCollapsed((previous) => !previous)}
          className="rounded-md p-2 text-slate-500 hover:bg-slate-200/70"
          title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          <MenuIcon />
        </button>
      </div>

      {!isSidebarCollapsed && (
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
          Menu
        </p>
      )}
      <nav className="space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.key
          return (
            <button
              key={item.name}
              onClick={() => navigateToView(item.key)}
              title={isSidebarCollapsed ? item.name : undefined}
              className={`flex w-full items-center rounded-xl px-3 py-2.5 text-sm transition ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500 hover:bg-slate-100'
              } ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} `}
            >
              <span className={isActive ? 'text-emerald-600' : 'text-slate-400'}>
                <Icon />
              </span>
              {!isSidebarCollapsed && <span className="font-medium">{item.name}</span>}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto">
        {!isSidebarCollapsed && (
          <p className="mb-3 mt-8 text-xs font-medium uppercase tracking-wider text-slate-400">
            General
          </p>
        )}
        <nav className="space-y-1">
          {generalItems.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.key
            return (
              <button
                key={item.name}
                onClick={() => navigateToView(item.key)}
                title={isSidebarCollapsed ? item.name : undefined}
                className={`flex w-full items-center rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-500 hover:bg-slate-100'
                } ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} `}
            >
              <span className={isActive ? 'text-emerald-600' : 'text-slate-400'}>
                <Icon />
              </span>
              {!isSidebarCollapsed && <span className="font-medium">{item.name}</span>}
            </button>
            )
          })}
        </nav>

        <button
          onClick={handleLogout}
          className={`mt-3 flex w-full items-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-100 ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}`}
        >
          <span className="text-slate-500">
            <AuthIcon />
          </span>
          {!isSidebarCollapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  )
}
