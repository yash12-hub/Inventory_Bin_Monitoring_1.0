export default function AuthScreen({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  designationOptions,
  rememberDevice,
  setRememberDevice,
  authError,
  handleSignUp,
  handleSignIn,
  continueAsGuest,
}) {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f6f8f7] px-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Team A Inventory</p>
          <h1 className="mt-1 text-xl font-bold text-slate-800">{authMode === 'signup' ? 'Create Account' : 'Sign In'}</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in for full access, or continue as guest for view-only mode.</p>
        </div>

        <div className="mb-4 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            onClick={() => {
              setAuthMode('signin')
            }}
            className={`rounded-md px-3 py-1.5 text-sm ${authMode === 'signin' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setAuthMode('signup')
            }}
            className={`rounded-md px-3 py-1.5 text-sm ${authMode === 'signup' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={authMode === 'signup' ? handleSignUp : handleSignIn} className="space-y-3">
          {authMode === 'signup' && (
            <>
              <input
                value={authForm.name}
                onChange={(event) => setAuthForm((previous) => ({ ...previous, name: event.target.value }))}
                placeholder="Full Name"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={authForm.designation}
                onChange={(event) => setAuthForm((previous) => ({ ...previous, designation: event.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {designationOptions.map((designation) => (
                  <option key={designation} value={designation}>
                    {designation}
                  </option>
                ))}
              </select>
            </>
          )}
          <input
            type="email"
            value={authForm.email}
            onChange={(event) => setAuthForm((previous) => ({ ...previous, email: event.target.value }))}
            placeholder="Email"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="password"
            value={authForm.password}
            onChange={(event) => setAuthForm((previous) => ({ ...previous, password: event.target.value }))}
            placeholder="Password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          {authMode === 'signup' && (
            <input
              value={authForm.secretCode}
              onChange={(event) => setAuthForm((previous) => ({ ...previous, secretCode: event.target.value }))}
              placeholder="Secret Access Code"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          )}

          <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={(event) => setRememberDevice(event.target.checked)}
            />
            Remember credentials on this device
          </label>

          {authError && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{authError}</p>}

          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            {authMode === 'signup' ? 'Create Account & Continue' : 'Sign In'}
          </button>
        </form>

        <button
          onClick={continueAsGuest}
          className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Continue as Guest (Read-only)
        </button>
      </section>
    </div>
  )
}
