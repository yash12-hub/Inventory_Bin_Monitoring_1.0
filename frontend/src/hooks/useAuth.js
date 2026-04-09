// ---------------------------------------------------------------------------
// useAuth — all authentication state, handlers, and profile management.
// ---------------------------------------------------------------------------
import { useState } from 'react'
import {
  readStoredUsers,
  writeStoredUsers,
  readStoredSession,
  writeStoredSession,
  readStoredRemember,
  writeStoredRemember,
  SIGNUP_SECRET_CODE,
} from '../utils/localStorage'

export default function useAuth() {
  const rememberedAuth = readStoredRemember()

  const [authSession, setAuthSession] = useState(() => readStoredSession())
  const [authMode, setAuthMode] = useState('signin')
  const [authForm, setAuthForm] = useState(() => ({
    name: '',
    designation: 'Manager',
    email: rememberedAuth?.email ?? '',
    password: rememberedAuth?.password ?? '',
    secretCode: '',
  }))
  const [rememberDevice, setRememberDevice] = useState(() => Boolean(rememberedAuth))
  const [authError, setAuthError] = useState('')
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [profileForm, setProfileForm] = useState({ name: '', email: '', designation: 'Manager', password: '' })
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')

  const isLoggedIn = Boolean(authSession)
  const isGuestMode = authSession?.mode === 'guest'
  const canManageInventory = isLoggedIn && !isGuestMode
  const accountDesignation = authSession?.designation ?? (isGuestMode ? 'Guest' : 'Manager')
  const accountAccess = isGuestMode ? 'Read-only' : 'Full Access'

  // ── Internal helpers ─────────────────────────────────────────────────────

  const signInWithAccount = (account) => {
    const session = {
      mode: 'full',
      name: account.name,
      email: account.email,
      designation: account.designation ?? 'Manager',
    }
    writeStoredSession(session)
    setAuthSession(session)
    setAuthError('')
    setIsProfileMenuOpen(false)
  }

  // ── Public handlers ──────────────────────────────────────────────────────

  const handleSignUp = (event) => {
    event.preventDefault()
    const name = authForm.name.trim()
    const designation = authForm.designation.trim()
    const email = authForm.email.trim().toLowerCase()
    const password = authForm.password.trim()
    const secretCode = authForm.secretCode.trim()

    if (!name || !designation || !email || !password || !secretCode) {
      setAuthError('Name, designation, email, password, and secret code are required.')
      return
    }

    if (secretCode !== SIGNUP_SECRET_CODE) {
      setAuthError('Invalid secret code. Access denied.')
      return
    }

    const users = readStoredUsers()
    const exists = users.some((user) => user.email === email)
    if (exists) {
      setAuthError('Account already exists for this email. Please sign in.')
      return
    }

    const nextUsers = [...users, { name, designation, email, password }]
    writeStoredUsers(nextUsers)
    if (rememberDevice) {
      writeStoredRemember({ email, password })
    } else {
      writeStoredRemember(null)
    }
    signInWithAccount({ name, designation, email })
    setAuthForm({ name: '', designation: 'Manager', email: '', password: '', secretCode: '' })
  }

  const handleSignIn = (event) => {
    event.preventDefault()
    const email = authForm.email.trim().toLowerCase()
    const password = authForm.password.trim()

    if (!email || !password) {
      setAuthError('Email and password are required.')
      return
    }

    const account = readStoredUsers().find((user) => user.email === email && user.password === password)
    if (!account) {
      setAuthError('Invalid credentials. Please try again.')
      return
    }

    signInWithAccount(account)
    if (rememberDevice) {
      writeStoredRemember({ email, password })
    } else {
      writeStoredRemember(null)
    }
    setAuthForm({ name: '', designation: 'Manager', email: '', password: '', secretCode: '' })
  }

  const continueAsGuest = () => {
    const session = {
      mode: 'guest',
      name: 'Guest User',
      designation: 'Guest',
      email: 'guest@local',
    }
    writeStoredSession(session)
    setAuthSession(session)
    setAuthError('')
  }

  const handleLogout = () => {
    const shouldLogout = window.confirm('Are you sure you want to log out from this device?')
    if (!shouldLogout) {
      return
    }
    writeStoredSession(null)
    setAuthSession(null)
    setAuthMode('signin')
    const remembered = readStoredRemember()
    setAuthForm({
      name: '',
      designation: 'Manager',
      email: remembered?.email ?? '',
      password: remembered?.password ?? '',
      secretCode: '',
    })
    setAuthError('')
    setIsProfileMenuOpen(false)
    setProfileMessage('')
    setProfileError('')
  }

  const handleSaveProfile = (event) => {
    event.preventDefault()
    if (isGuestMode) {
      setProfileError('Guest profile cannot be edited. Sign in with a full account.')
      setProfileMessage('')
      return
    }

    const name = profileForm.name.trim()
    const email = profileForm.email.trim().toLowerCase()
    const designation = profileForm.designation.trim()
    const password = profileForm.password.trim()

    if (!name || !email || !designation || !password) {
      setProfileError('Name, designation, email, and password are required.')
      setProfileMessage('')
      return
    }

    const users = readStoredUsers()
    const currentEmail = authSession?.email?.toLowerCase()
    const duplicate = users.some((user) => user.email === email && user.email !== currentEmail)
    if (duplicate) {
      setProfileError('Another account already uses this email.')
      setProfileMessage('')
      return
    }

    const targetIndex = users.findIndex((user) => user.email === currentEmail)
    const updatedUser = { name, email, designation, password }
    const nextUsers = [...users]
    if (targetIndex >= 0) {
      nextUsers[targetIndex] = updatedUser
    } else {
      nextUsers.push(updatedUser)
    }
    writeStoredUsers(nextUsers)

    if (rememberDevice) {
      writeStoredRemember({ email, password })
    }

    const nextSession = {
      mode: 'full',
      name,
      email,
      designation,
    }
    writeStoredSession(nextSession)
    setAuthSession(nextSession)
    setProfileMessage('Profile updated successfully.')
    setProfileError('')
  }

  const handleDeleteProfile = () => {
    if (isGuestMode) {
      setProfileError('Guest account cannot be deleted.')
      setProfileMessage('')
      return
    }

    const confirmed = window.confirm('Delete this profile permanently from this device?')
    if (!confirmed) {
      return
    }

    const currentEmail = authSession?.email?.toLowerCase()
    const remainingUsers = readStoredUsers().filter((user) => user.email !== currentEmail)
    writeStoredUsers(remainingUsers)

    const remembered = readStoredRemember()
    if (remembered?.email?.toLowerCase() === currentEmail) {
      writeStoredRemember(null)
      setRememberDevice(false)
    }

    writeStoredSession(null)
    setAuthSession(null)
    setAuthMode('signin')
    setAuthForm({ name: '', designation: 'Manager', email: '', password: '', secretCode: '' })
    setProfileForm({ name: '', email: '', designation: 'Manager', password: '' })
    setProfileMessage('')
    setProfileError('')
    setIsProfileMenuOpen(false)
    setAuthError('Profile deleted. Create a new account to continue.')
  }

  // ── Sync profile form when session changes ───────────────────────────────

  const syncProfileForm = () => {
    if (!authSession) {
      return
    }
    setProfileForm({
      name: authSession.name ?? '',
      email: authSession.email ?? '',
      designation: authSession.designation ?? 'Manager',
      password: readStoredUsers().find((user) => user.email === authSession.email)?.password ?? '',
    })
  }

  return {
    // state
    authSession,
    setAuthSession,
    authMode,
    setAuthMode,
    authForm,
    setAuthForm,
    rememberDevice,
    setRememberDevice,
    authError,
    setAuthError,
    isProfileMenuOpen,
    setIsProfileMenuOpen,
    profileForm,
    setProfileForm,
    profileMessage,
    profileError,

    // derived
    isLoggedIn,
    isGuestMode,
    canManageInventory,
    accountDesignation,
    accountAccess,

    // handlers
    handleSignUp,
    handleSignIn,
    continueAsGuest,
    handleLogout,
    handleSaveProfile,
    handleDeleteProfile,
    syncProfileForm,
  }
}
