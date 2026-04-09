export default function SettingsView({
  appSettings,
  setAppSettings,
  authSession,
  accountDesignation,
  accountAccess,
  profileForm,
  setProfileForm,
  designationOptions,
  rememberDevice,
  setRememberDevice,
  writeStoredRemember,
  profileError,
  profileMessage,
  handleSaveProfile,
  isGuestMode,
  handleDeleteProfile,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
      <h3 className="text-base font-semibold text-slate-800">Settings</h3>
      <p className="mt-1 text-sm text-slate-500">Control alert volume, history depth, theme mode, and profile access.</p>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1.8fr]">
        <div className="space-y-4">
          <article className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
            <p className="text-sm font-semibold text-slate-700">App Preferences</p>
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Notifications kept</span>
                <select
                  value={appSettings.notificationLimit}
                  onChange={(event) =>
                    setAppSettings((previous) => ({
                      ...previous,
                      notificationLimit: Number(event.target.value) === 20 ? 20 : 10,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value={10}>Last 10 alerts</option>
                  <option value={20}>Last 20 alerts</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Transactions kept</span>
                <select
                  value={appSettings.transactionLimit}
                  onChange={(event) =>
                    setAppSettings((previous) => ({
                      ...previous,
                      transactionLimit: Number(event.target.value) === 200 ? 200 : 100,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value={100}>Last 100 transactions</option>
                  <option value={200}>Last 200 transactions</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Theme mode</span>
                <select
                  value={appSettings.themeMode}
                  onChange={(event) =>
                    setAppSettings((previous) => ({
                      ...previous,
                      themeMode: event.target.value === 'dark' ? 'dark' : 'light',
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="light">Sun Day (Light)</option>
                  <option value="dark">Moon Night (Dark)</option>
                </select>
              </label>
            </div>
          </article>

          <article className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
            <p className="text-sm font-semibold text-slate-700">Account Snapshot</p>
            <p className="mt-3 text-sm font-medium text-slate-800">{authSession?.name}</p>
            <p className="text-xs text-slate-500">{authSession?.email}</p>
            <p className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
              {accountDesignation} • {accountAccess}
            </p>
            <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
              Notifications: {appSettings.notificationLimit} • Transactions: {appSettings.transactionLimit} • Theme: {appSettings.themeMode === 'dark' ? 'Moon Night' : 'Sun Day'}
            </div>
          </article>
        </div>

        <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="mb-3 text-sm font-semibold text-slate-700">Edit Profile</p>
          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="md:col-span-1">
              <label className="mb-1 block text-xs font-medium text-slate-600">Name</label>
              <input
                value={profileForm.name}
                onChange={(event) => setProfileForm((previous) => ({ ...previous, name: event.target.value }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-1">
              <label className="mb-1 block text-xs font-medium text-slate-600">Designation</label>
              <select
                value={profileForm.designation}
                onChange={(event) => setProfileForm((previous) => ({ ...previous, designation: event.target.value }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {designationOptions.map((designation) => (
                  <option key={designation} value={designation}>
                    {designation}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-1">
              <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(event) => setProfileForm((previous) => ({ ...previous, email: event.target.value }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-1">
              <label className="mb-1 block text-xs font-medium text-slate-600">Password</label>
              <input
                type="password"
                value={profileForm.password}
                onChange={(event) => setProfileForm((previous) => ({ ...previous, password: event.target.value }))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <label className="md:col-span-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={rememberDevice}
                onChange={(event) => {
                  setRememberDevice(event.target.checked)
                  if (!event.target.checked) {
                    writeStoredRemember(null)
                  }
                }}
              />
              Remember this account on this device
            </label>

            {profileError && <p className="md:col-span-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{profileError}</p>}
            {profileMessage && <p className="md:col-span-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{profileMessage}</p>}

            <div className="md:col-span-2 flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={isGuestMode}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
              >
                Save Profile Changes
              </button>
              <button
                type="button"
                onClick={handleDeleteProfile}
                disabled={isGuestMode}
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete Profile
              </button>
            </div>
          </form>
        </article>
      </div>
    </section>
  )
}
