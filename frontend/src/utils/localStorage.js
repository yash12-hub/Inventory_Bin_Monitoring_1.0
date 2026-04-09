// ---------------------------------------------------------------------------
// Local-Storage helpers — every key, read, and write used across the app.
// Pure functions only; no React dependency.
// ---------------------------------------------------------------------------

const AUTH_USERS_KEY = 'inventory_users_v1'
const AUTH_SESSION_KEY = 'inventory_session_v1'
const AUTH_REMEMBER_KEY = 'inventory_remember_v1'
const BRAND_SHELF_ASSIGNMENTS_KEY = 'inventory_brand_shelf_assignments_v1'
const APP_SETTINGS_KEY = 'inventory_app_settings_v1'

export const SIGNUP_SECRET_CODE = '2482'

// ── Users ──────────────────────────────────────────────────────────────────

export const readStoredUsers = () => {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    return []
  }
}

export const writeStoredUsers = (users) => {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users))
}

// ── Session ────────────────────────────────────────────────────────────────

export const readStoredSession = () => {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (!parsed || typeof parsed !== 'object') {
      return null
    }
    return parsed
  } catch (error) {
    return null
  }
}

export const writeStoredSession = (session) => {
  if (!session) {
    localStorage.removeItem(AUTH_SESSION_KEY)
    return
  }
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
}

// ── Remember device ────────────────────────────────────────────────────────

export const readStoredRemember = () => {
  try {
    const raw = localStorage.getItem(AUTH_REMEMBER_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (!parsed || typeof parsed !== 'object') {
      return null
    }
    return parsed
  } catch (error) {
    return null
  }
}

export const writeStoredRemember = (rememberData) => {
  if (!rememberData) {
    localStorage.removeItem(AUTH_REMEMBER_KEY)
    return
  }
  localStorage.setItem(AUTH_REMEMBER_KEY, JSON.stringify(rememberData))
}

// ── Brand-shelf assignments ────────────────────────────────────────────────

export const readStoredBrandShelfAssignments = () => {
  try {
    const raw = localStorage.getItem(BRAND_SHELF_ASSIGNMENTS_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    if (!parsed || typeof parsed !== 'object') {
      return {}
    }
    // Normalize legacy format: { brand: number } → { brand: [number] }
    const normalized = {}
    for (const [brand, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) {
        normalized[brand] = value.filter((n) => Number.isInteger(n) && n >= 1)
      } else if (Number.isInteger(Number(value)) && Number(value) >= 1) {
        normalized[brand] = [Number(value)]
      }
    }
    return normalized
  } catch (error) {
    return {}
  }
}

export const writeStoredBrandShelfAssignments = (assignments) => {
  localStorage.setItem(BRAND_SHELF_ASSIGNMENTS_KEY, JSON.stringify(assignments ?? {}))
}

// ── App settings ───────────────────────────────────────────────────────────

export const defaultAppSettings = {
  notificationLimit: 10,
  transactionLimit: 100,
  themeMode: 'light',
}

export const readStoredAppSettings = () => {
  try {
    const raw = localStorage.getItem(APP_SETTINGS_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (!parsed || typeof parsed !== 'object') {
      return defaultAppSettings
    }

    const notificationLimit = Number(parsed.notificationLimit)
    const transactionLimit = Number(parsed.transactionLimit)
    const themeMode = parsed.themeMode === 'dark' ? 'dark' : 'light'

    return {
      notificationLimit: notificationLimit === 20 ? 20 : 10,
      transactionLimit: transactionLimit === 200 ? 200 : 100,
      themeMode,
    }
  } catch (error) {
    return defaultAppSettings
  }
}

export const writeStoredAppSettings = (settings) => {
  localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(settings ?? defaultAppSettings))
}
