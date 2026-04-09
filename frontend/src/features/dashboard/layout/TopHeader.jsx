import {
  BellIcon,
  ChevronDownIcon,
  IconButton,
  MoonIcon,
  SunIcon,
} from '../DashboardIcons'

export default function TopHeader({
  isDarkMode,
  setAppSettings,
  openNotifications,
  unreadNotificationCount,
  isNotificationOpen,
  combinedNotifications,
  handleMarkAllNotificationsRead,
  canManageInventory,
  markingNotificationIds,
  handleMarkNotificationRead,
  authSession,
  accountDesignation,
  accountAccess,
  isProfileMenuOpen,
  setIsProfileMenuOpen,
  openProfileSettings,
  writeStoredSession,
  setAuthSession,
  setAuthMode,
  setAuthForm,
  setAuthError,
  navigateToView,
  handleLogout,
}) {
  return (
    <header className="mb-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <div>
        <p className="text-sm font-semibold text-slate-800">Team A</p>
        <p className="text-xs text-slate-400">Electronics & gadget inventory — bin tracking & stock insights</p>
      </div>

      <div className="flex items-center gap-2">
        <IconButton
          onClick={() =>
            setAppSettings((previous) => ({
              ...previous,
              themeMode: previous.themeMode === 'dark' ? 'light' : 'dark',
            }))
          }
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <SunIcon /> : <MoonIcon />}
        </IconButton>

        <div className="relative">
          <IconButton onClick={openNotifications} title="Notifications">
            <BellIcon />
            {unreadNotificationCount > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
              </span>
            )}
          </IconButton>

          {isNotificationOpen && (
            <div className="absolute right-0 z-20 mt-2 max-h-80 w-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-[0_10px_30px_rgba(15,23,42,0.15)]">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">Notifications</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{combinedNotifications.length} alerts</span>
                  <button
                    onClick={handleMarkAllNotificationsRead}
                    disabled={!canManageInventory || unreadNotificationCount === 0}
                    className="rounded border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Mark all
                  </button>
                </div>
              </div>
              {combinedNotifications.length === 0 && (
                <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  No new stock alerts.
                </p>
              )}
              {combinedNotifications.map((alertItem) => (
                <div key={alertItem.id} className="mb-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 last:mb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-700">{alertItem.title}</p>
                    {alertItem.backend && !alertItem.read && (
                      <button
                        onClick={() => handleMarkNotificationRead(alertItem.id)}
                        disabled={!canManageInventory || markingNotificationIds.includes(alertItem.id)}
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {markingNotificationIds.includes(alertItem.id) ? 'Saving...' : 'Mark read'}
                      </button>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">{alertItem.detail}</p>
                  {alertItem.shortagePercent !== undefined && (
                    <p className="mt-0.5 text-[11px] text-slate-400">Shortage {alertItem.shortagePercent.toFixed(1)}%</p>
                  )}
                  {alertItem.timestamp && (
                    <p className="mt-0.5 text-[11px] text-slate-400">{new Date(alertItem.timestamp).toLocaleString()}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative ml-1">
          <button
            onClick={() => setIsProfileMenuOpen((previous) => !previous)}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 hover:bg-slate-100"
          >
            <div className="h-8 w-8 rounded-full bg-emerald-200" />
            <div className="leading-tight text-left">
              <p className="text-sm font-semibold text-slate-700">{authSession?.name ?? 'User'}</p>
              <p className="text-xs text-slate-400">{accountDesignation} ({accountAccess})</p>
            </div>
            <ChevronDownIcon />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_10px_30px_rgba(15,23,42,0.15)]">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <p className="text-sm font-semibold text-slate-700">{authSession?.name}</p>
                <p className="text-xs text-slate-500">{authSession?.email}</p>
                <p className="mt-1 text-[11px] font-medium text-emerald-700">{accountDesignation} • {accountAccess}</p>
              </div>
              <div className="mt-2 grid gap-2">
                <button
                  onClick={openProfileSettings}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Profile & Security
                </button>
                <button
                  onClick={() => {
                    writeStoredSession(null)
                    setAuthSession(null)
                    setAuthMode('signup')
                    setAuthForm({ name: '', designation: 'Manager', email: '', password: '', secretCode: '' })
                    setAuthError('Create a new profile with the secret code.')
                    setIsProfileMenuOpen(false)
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Add New Profile
                </button>
                <button
                  onClick={() => {
                    navigateToView('help')
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Help Center
                </button>
                <button
                  onClick={handleLogout}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-left text-xs font-medium text-rose-700 hover:bg-rose-100"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
