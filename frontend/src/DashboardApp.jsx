import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import {
  addStock,
  createBrand,
  createProduct,
  deleteBrand,
  deleteProduct,
  fetchNotifications,
  fetchProducts,
  fetchTransactions,
  markNotificationRead,
  markAllNotificationsRead,
  moveOutStock,
  updateProduct,
} from './api/inventoryApi'

const LazyWeeklyStockChart = lazy(() => import('./components/charts/LazyCharts.jsx').then((module) => ({ default: module.WeeklyStockChart })))
const LazyCategoryStockBarChart = lazy(() => import('./components/charts/LazyCharts.jsx').then((module) => ({ default: module.CategoryStockBarChart })))
const LazyStockSharePieChart = lazy(() => import('./components/charts/LazyCharts.jsx').then((module) => ({ default: module.StockSharePieChart })))

const menuItems = [
  { key: 'dashboard', name: 'Dashboard / Home', icon: DashboardIcon },
  { key: 'inventory', name: 'View Inventory', icon: ItemsIcon },
  { key: 'add-items', name: 'Add Items', icon: AddItemIcon },
  { key: 'sell-items', name: 'Move Out Items', icon: SellItemIcon },
  { key: 'edit-auto-order', name: 'Edit / Auto Order', icon: EditAutoOrderIcon },
  { key: 'transactions', name: 'Transaction History', icon: TransactionIcon },
  { key: 'bins', name: 'Bin Layout', icon: RevenueIcon },
]

const generalItems = [
  { key: 'settings', name: 'Settings', icon: SettingsIcon },
  { key: 'help', name: 'Help', icon: HelpIcon },
]

const kpiCards = [
  { title: 'Total Bin Capacity Used', value: '0%', subtitle: 'Across all mobile inventory bins', icon: StockIcon, iconTone: 'bg-sky-50 text-sky-600' },
  { title: 'Total Brands', value: '5', subtitle: 'Apple, Samsung, Redmi, Vivo, OPPO', icon: ItemsIcon, iconTone: 'bg-violet-50 text-violet-600' },
  { title: 'Total Categories', value: '25', subtitle: 'Series mapped across all brands', icon: CategoryIcon, iconTone: 'bg-indigo-50 text-indigo-600' },
  { title: 'Total Stock Units', value: '12,840', subtitle: 'Available across all bins', icon: DashboardIcon, iconTone: 'bg-emerald-50 text-emerald-600' },
  { title: 'Low Stock Items', value: '37', subtitle: 'Below minimum threshold', icon: AlertIcon, iconTone: 'bg-amber-50 text-amber-700' },
  { title: 'Out of Stock', value: '12', subtitle: 'Immediate replenishment needed', icon: WarningIcon, iconTone: 'bg-rose-50 text-rose-700' },
]

const AUTH_USERS_KEY = 'inventory_users_v1'
const AUTH_SESSION_KEY = 'inventory_session_v1'
const AUTH_REMEMBER_KEY = 'inventory_remember_v1'
const BRAND_SHELF_ASSIGNMENTS_KEY = 'inventory_brand_shelf_assignments_v1'
const APP_SETTINGS_KEY = 'inventory_app_settings_v1'
const SIGNUP_SECRET_CODE = '2482'

const designationOptions = ['Manager', 'Supervisor', 'Owner', 'Stakeholder', 'Admin']

const readStoredUsers = () => {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    return []
  }
}

const writeStoredUsers = (users) => {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users))
}

const readStoredSession = () => {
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

const writeStoredSession = (session) => {
  if (!session) {
    localStorage.removeItem(AUTH_SESSION_KEY)
    return
  }
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
}

const readStoredRemember = () => {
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

const writeStoredRemember = (rememberData) => {
  if (!rememberData) {
    localStorage.removeItem(AUTH_REMEMBER_KEY)
    return
  }
  localStorage.setItem(AUTH_REMEMBER_KEY, JSON.stringify(rememberData))
}

const readStoredBrandShelfAssignments = () => {
  try {
    const raw = localStorage.getItem(BRAND_SHELF_ASSIGNMENTS_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    if (!parsed || typeof parsed !== 'object') {
      return {}
    }
    return parsed
  } catch (error) {
    return {}
  }
}

const writeStoredBrandShelfAssignments = (assignments) => {
  localStorage.setItem(BRAND_SHELF_ASSIGNMENTS_KEY, JSON.stringify(assignments ?? {}))
}

const defaultAppSettings = {
  notificationLimit: 10,
  transactionLimit: 100,
  themeMode: 'light',
}

const readStoredAppSettings = () => {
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

const writeStoredAppSettings = (settings) => {
  localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(settings ?? defaultAppSettings))
}

const defaultCategoryOptions = ['Flagship', 'Premium', 'Core', 'Accessories', 'Mid Range', 'Foldable', 'Budget']

const yAxisTicks = [0, 50, 100, 200, 300, 500, 1000]

const brandColors = ['#16a34a', '#2563eb', '#f97316', '#7c3aed', '#dc2626', '#0891b2']
const TOTAL_SHELVES = 50
const ROWS_PER_SHELF = 10
const ROW_CAPACITY = 1000

const brandColorMap = {
  Apple: '#64748b',
  Samsung: '#2563eb',
  Redmi: '#16a34a',
  Vivo: '#7c3aed',
  OPPO: '#f97316',
}

const brandShadeMap = {
  Apple: ['#64748b', '#7b879b', '#92a0ac', '#a8b8c0', '#c0cfd6'],
  Samsung: ['#2563eb', '#3b7af0', '#5391f3', '#70a7f5', '#8dbcf8'],
  Redmi: ['#16a34a', '#24b15a', '#3abc6d', '#5ec889', '#82d5a5'],
  Vivo: ['#7c3aed', '#8f51ef', '#a26af1', '#b585f3', '#c8a1f5'],
  OPPO: ['#f97316', '#fb8535', '#fc9653', '#fda772', '#feb991'],
}

const initialBrandInventory = [
  {
    brand: 'Apple',
    models: [
      { name: 'iPhone 17 Pro Max', category: 'Flagship', stock: 210, minQty: 80, price: 1399 },
      { name: 'iPhone 16 Pro', category: 'Flagship', stock: 168, minQty: 70, price: 1249 },
      { name: 'iPhone 16', category: 'Core', stock: 145, minQty: 65, price: 999 },
      { name: 'iPhone 15 Pro', category: 'Premium', stock: 118, minQty: 60, price: 1149 },
      { name: 'iPhone 15', category: 'Core', stock: 82, minQty: 45, price: 899 },
      { name: 'AirPods Pro', category: 'Accessories', stock: 54, minQty: 25, price: 249 },
    ],
  },
  {
    brand: 'Samsung',
    models: [
      { name: 'Galaxy S24 Ultra', category: 'Flagship', stock: 176, minQty: 70, price: 1199 },
      { name: 'Galaxy S24', category: 'Flagship', stock: 132, minQty: 60, price: 899 },
      { name: 'Galaxy A55', category: 'Mid Range', stock: 146, minQty: 55, price: 399 },
      { name: 'Galaxy Z Flip 5', category: 'Foldable', stock: 68, minQty: 30, price: 999 },
      { name: 'Galaxy Buds FE', category: 'Accessories', stock: 61, minQty: 30, price: 109 },
    ],
  },
  {
    brand: 'Redmi',
    models: [
      { name: 'Redmi Note 13 Pro+', category: 'Mid Range', stock: 158, minQty: 65, price: 349 },
      { name: 'Redmi Note 13 Pro', category: 'Mid Range', stock: 141, minQty: 60, price: 309 },
      { name: 'Redmi 13C', category: 'Budget', stock: 174, minQty: 80, price: 169 },
      { name: 'Redmi K70', category: 'Flagship', stock: 72, minQty: 35, price: 499 },
      { name: 'Redmi Buds 5', category: 'Accessories', stock: 49, minQty: 22, price: 49 },
    ],
  },
  {
    brand: 'Vivo',
    models: [
      { name: 'Vivo X100 Pro', category: 'Flagship', stock: 88, minQty: 40, price: 799 },
      { name: 'Vivo X100', category: 'Flagship', stock: 94, minQty: 42, price: 699 },
      { name: 'Vivo V30 Pro', category: 'Mid Range', stock: 136, minQty: 58, price: 499 },
      { name: 'Vivo Y200', category: 'Budget', stock: 128, minQty: 55, price: 299 },
      { name: 'Vivo TWS Air', category: 'Accessories', stock: 46, minQty: 20, price: 59 },
    ],
  },
  {
    brand: 'OPPO',
    models: [
      { name: 'OPPO Find X7', category: 'Flagship', stock: 104, minQty: 46, price: 749 },
      { name: 'OPPO Reno 11 Pro', category: 'Premium', stock: 96, minQty: 40, price: 579 },
      { name: 'OPPO Reno 11', category: 'Mid Range', stock: 122, minQty: 52, price: 429 },
      { name: 'OPPO A79 5G', category: 'Budget', stock: 134, minQty: 60, price: 299 },
      { name: 'OPPO Enco Air3', category: 'Accessories', stock: 58, minQty: 24, price: 69 },
    ],
  },
]

const withAutoOrderDefaults = (inventory) =>
  inventory.map((brandItem) => ({
    ...brandItem,
    models: brandItem.models.map((model) => ({
      ...model,
      autoOrderEnabled: model.autoOrderEnabled ?? false,
      autoOrderQty: model.autoOrderQty ?? 0,
    })),
  }))

const toInventoryData = (products) => {
  const grouped = products.reduce((accumulator, product) => {
    const brandKey = product.brandName
    const existing = accumulator.get(brandKey) ?? {
      brand: product.brandName,
      brandId: product.brandId,
      models: [],
    }
    existing.models.push({
      id: product.id,
      name: product.name,
      category: product.category,
      stock: product.stock,
      minQty: product.minQty,
      price: Number(product.price),
      autoOrderEnabled: product.autoOrderEnabled,
      autoOrderQty: product.autoOrderQty,
    })
    accumulator.set(brandKey, existing)
    return accumulator
  }, new Map())

  return withAutoOrderDefaults(
    Array.from(grouped.values())
      .map((brandItem) => ({
        ...brandItem,
        models: brandItem.models.sort((left, right) => left.name.localeCompare(right.name)),
      }))
      .sort((left, right) => left.brand.localeCompare(right.brand)),
  )
}

const toTransactionType = (type) => {
  if (type === 'ADD_STOCK') return 'add-stock'
  if (type === 'NEW_SERIES') return 'new-series'
  if (type === 'NEW_BRAND') return 'new-brand'
  if (type === 'SELL') return 'move-out'
  if (type === 'DELETE_SERIES') return 'delete-series'
  if (type === 'DELETE_BRAND') return 'delete-brand'
  if (type === 'AUTO_ORDER') return 'auto-order'
  return 'system'
}

const toNotificationType = (type) => {
  if (type === 'LOW_STOCK') return 'low-stock'
  if (type === 'OUT_OF_STOCK') return 'out-of-stock'
  if (type === 'AUTO_ORDER') return 'auto-order'
  return 'system'
}

function DashboardApp() {
  const rememberedAuth = readStoredRemember()
  const storedAppSettings = readStoredAppSettings()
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
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(() => storedAppSettings.themeMode === 'dark')
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const [systemNotifications, setSystemNotifications] = useState([])
  const [isSyncing, setIsSyncing] = useState(false)
  const [activeView, setActiveView] = useState('dashboard')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [inventoryData, setInventoryData] = useState([])
  const [brandShelfAssignments, setBrandShelfAssignments] = useState(() => readStoredBrandShelfAssignments())
  const [appSettings, setAppSettings] = useState(() => storedAppSettings)

  const [addMode, setAddMode] = useState('item')
  const [addItemType, setAddItemType] = useState('existing-series')
  const [addForm, setAddForm] = useState({ brand: '', series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
  const [newBrandForm, setNewBrandForm] = useState({ brand: '', series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })

  const [sellMode, setSellMode] = useState('sell-stock')
  const [deleteTarget, setDeleteTarget] = useState('series')
  const [sellForm, setSellForm] = useState({ brand: '', series: '', quantity: '' })
  const [deleteSeriesForm, setDeleteSeriesForm] = useState({ brand: '', series: '', confirmText: '' })
  const [deleteBrandForm, setDeleteBrandForm] = useState({ brand: '', confirmText: '' })

  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [showLowStockFilters, setShowLowStockFilters] = useState(false)
  const [lowStockFilterBrand, setLowStockFilterBrand] = useState('all')
  const [lowStockFilterCategory, setLowStockFilterCategory] = useState('all')
  const [lowStockSearchTerm, setLowStockSearchTerm] = useState('')
  const [lowStockSortBy, setLowStockSortBy] = useState('severity')
  const [showInventoryFilters, setShowInventoryFilters] = useState(false)
  const [inventoryFilterBrand, setInventoryFilterBrand] = useState('all')
  const [inventoryFilterCategory, setInventoryFilterCategory] = useState('all')
  const [inventoryFilterStatus, setInventoryFilterStatus] = useState('all')
  const [inventorySearchTerm, setInventorySearchTerm] = useState('')
  const [inventorySortBy, setInventorySortBy] = useState('share-desc')
  const [editDrafts, setEditDrafts] = useState({})
  const [transactions, setTransactions] = useState([])
  const [rawNotifications, setRawNotifications] = useState([])
  const [markingNotificationIds, setMarkingNotificationIds] = useState([])
  const [selectedShelfNumber, setSelectedShelfNumber] = useState(null)
  const [binSearchTerm, setBinSearchTerm] = useState('')
  const lowStockSectionRef = useRef(null)
  const inventoryBreakdownSectionRef = useRef(null)
  const shelfRowDetailsRef = useRef(null)

  const isLoggedIn = Boolean(authSession)
  const isGuestMode = authSession?.mode === 'guest'
  const canManageInventory = isLoggedIn && !isGuestMode

  const accountDesignation = authSession?.designation ?? (isGuestMode ? 'Guest' : 'Manager')
  const accountAccess = isGuestMode ? 'Read-only' : 'Full Access'

  const showActionState = (message, isError = false) => {
    if (isError) {
      setActionError(message)
      setActionMessage('')
      return
    }
    setActionMessage(message)
    setActionError('')
  }

  const resetActionState = () => {
    setActionError('')
    setActionMessage('')
  }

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

  const openProfileSettings = () => {
    setActiveView('settings')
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

  const requireWriteAccess = () => {
    if (!canManageInventory) {
      showActionState('Guest mode is read-only. Sign in with an account for full access.', true)
      return false
    }
    return true
  }

  const normalized = (value) => value.trim()

  const resolveCategoryValue = (category, customCategory) =>
    category === '__custom__' ? normalized(customCategory) : category

  const productIdByBrandSeries = useMemo(
    () =>
      inventoryData.reduce((accumulator, brandItem) => {
        brandItem.models.forEach((model) => {
          accumulator.set(`${brandItem.brand}::${model.name}`, model.id)
        })
        return accumulator
      }, new Map()),
    [inventoryData],
  )

  const brandIdByName = useMemo(
    () =>
      inventoryData.reduce((accumulator, brandItem) => {
        accumulator.set(brandItem.brand, brandItem.brandId)
        return accumulator
      }, new Map()),
    [inventoryData],
  )

  const syncFromBackend = async () => {
    setIsSyncing(true)
    try {
      const [products, transactionRows, notifications] = await Promise.all([
        fetchProducts(),
        fetchTransactions({ limit: appSettings.transactionLimit }),
        fetchNotifications({ limit: appSettings.notificationLimit }),
      ])

      setInventoryData(toInventoryData(products))
      setTransactions(
        transactionRows.map((entry) => ({
          id: entry.id,
          timestamp: entry.createdAt,
          type: toTransactionType(entry.transactionType),
          brand: entry.brandName,
          series: entry.productName,
          category: entry.categoryName,
          quantity: entry.quantity ?? 0,
          unitPrice: Number(entry.unitPrice ?? 0),
          revenueAmount: Number(entry.revenueAmount ?? 0),
          note: entry.note ?? '',
        })),
      )

      setRawNotifications(notifications)
      setSystemNotifications(
        notifications.map((entry) => ({
          id: entry.id,
          title: entry.title,
          detail: entry.detail,
          type: toNotificationType(entry.notificationType),
          timestamp: entry.createdAt,
          read: entry.read,
        })),
      )
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to sync data from backend.', true)
    } finally {
      setIsSyncing(false)
    }
  }

  useEffect(() => {
    syncFromBackend()
  }, [appSettings.transactionLimit, appSettings.notificationLimit])

  useEffect(() => {
    writeStoredAppSettings(appSettings)
    setIsDarkMode(appSettings.themeMode === 'dark')
  }, [appSettings])

  useEffect(() => {
    if (!authSession) {
      return
    }
    setProfileForm({
      name: authSession.name ?? '',
      email: authSession.email ?? '',
      designation: authSession.designation ?? 'Manager',
      password: readStoredUsers().find((user) => user.email === authSession.email)?.password ?? '',
    })
  }, [authSession])

  const navigateToView = (viewKey) => {
    setActiveView(viewKey)
    setIsNotificationOpen(false)
    setIsProfileMenuOpen(false)
    resetActionState()
    if (viewKey === 'sell-items') {
      setSellMode('sell-stock')
      setSellForm({ brand: '', series: '', quantity: '' })
    }
    if (viewKey === 'add-items') {
      setAddMode('item')
      setAddItemType('existing-series')
      setAddForm((previous) => ({ ...previous, quantity: '' }))
    }
  }

  const brandSummaryCards = useMemo(
    () =>
      inventoryData.map((brandItem) => {
        const categories = new Set(brandItem.models.map((model) => model.category)).size
        const totalStock = brandItem.models.reduce((sum, model) => sum + model.stock, 0)
        return {
          brand: brandItem.brand,
          categories,
          totalStock,
          totalSeries: brandItem.models.length,
        }
      }),
    [inventoryData],
  )

  const brandNames = useMemo(() => inventoryData.map((brandItem) => brandItem.brand), [inventoryData])

  useEffect(() => {
    writeStoredBrandShelfAssignments(brandShelfAssignments)
  }, [brandShelfAssignments])

  useEffect(() => {
    if (inventoryData.length === 0) {
      return
    }

    setBrandShelfAssignments((previous) => {
      const nextAssignments = {}
      const usedShelves = new Set()

      inventoryData.forEach((brandItem) => {
        const assignedShelf = Number(previous?.[brandItem.brand])
        if (
          Number.isInteger(assignedShelf)
          && assignedShelf >= 1
          && assignedShelf <= TOTAL_SHELVES
          && !usedShelves.has(assignedShelf)
        ) {
          nextAssignments[brandItem.brand] = assignedShelf
          usedShelves.add(assignedShelf)
        }
      })

      const freeShelves = []
      for (let shelf = 1; shelf <= TOTAL_SHELVES; shelf += 1) {
        if (!usedShelves.has(shelf)) {
          freeShelves.push(shelf)
        }
      }

      inventoryData.forEach((brandItem) => {
        if (nextAssignments[brandItem.brand]) {
          return
        }
        if (freeShelves.length === 0) {
          return
        }
        const randomIndex = Math.floor(Math.random() * freeShelves.length)
        const [pickedShelf] = freeShelves.splice(randomIndex, 1)
        nextAssignments[brandItem.brand] = pickedShelf
      })

      const previousText = JSON.stringify(previous ?? {})
      const nextText = JSON.stringify(nextAssignments)
      if (previousText === nextText) {
        return previous
      }
      return nextAssignments
    })
  }, [inventoryData])

  const getSeriesForBrand = (brandName) => {
    const selected = inventoryData.find((brandItem) => brandItem.brand === brandName)
    if (!selected) {
      return []
    }
    return selected.models.map((model) => model.name)
  }

  const getCategoriesForBrand = (brandName) => {
    const selected = inventoryData.find((brandItem) => brandItem.brand === brandName)
    if (!selected) {
      return []
    }
    return [...new Set(selected.models.map((model) => model.category))]
  }

  const getCategoryForSeries = (brandName, seriesName) => {
    const selectedBrandItem = inventoryData.find((brandItem) => brandItem.brand === brandName)
    const selectedSeriesItem = selectedBrandItem?.models.find((model) => model.name === seriesName)
    return selectedSeriesItem?.category ?? ''
  }

  const getSeriesDetails = (brandName, seriesName) => {
    const selectedBrandItem = inventoryData.find((brandItem) => brandItem.brand === brandName)
    const selectedSeriesItem = selectedBrandItem?.models.find((model) => model.name === seriesName)
    if (!selectedSeriesItem) {
      return null
    }
    return {
      brand: selectedBrandItem.brand,
      series: selectedSeriesItem.name,
      category: selectedSeriesItem.category,
      stock: selectedSeriesItem.stock,
      minQty: selectedSeriesItem.minQty,
      price: selectedSeriesItem.price,
    }
  }

  const categoryOptions = useMemo(
    () => [...new Set([...defaultCategoryOptions, ...inventoryData.flatMap((brandItem) => brandItem.models.map((model) => model.category))])],
    [inventoryData],
  )

  const selectedBrandData = useMemo(() => {
    if (selectedBrand === 'all') {
      return {
        brand: 'All Brands',
        models: inventoryData.flatMap((brandItem) =>
          brandItem.models.map((model) => ({
            ...model,
            brand: brandItem.brand,
          })),
        ),
      }
    }
    return inventoryData.find((item) => item.brand === selectedBrand) ?? {
      brand: 'All Brands',
      models: inventoryData.flatMap((brandItem) =>
        brandItem.models.map((model) => ({
          ...model,
          brand: brandItem.brand,
        })),
      ),
    }
  }, [selectedBrand, inventoryData])

  const selectedBrandTotalStock = useMemo(
    () => selectedBrandData.models.reduce((sum, model) => sum + model.stock, 0),
    [selectedBrandData],
  )

  const selectedBrandCategoryData = useMemo(() => {
    const grouped = selectedBrandData.models.reduce((accumulator, model) => {
      const existing = accumulator.get(model.category) ?? 0
      accumulator.set(model.category, existing + model.stock)
      return accumulator
    }, new Map())

    return Array.from(grouped.entries()).map(([category, stock]) => ({
      category,
      stock,
    }))
  }, [selectedBrandData])

  const selectedBrandPieData = useMemo(() => {
    if (selectedBrand === 'all') {
      return brandSummaryCards.map((brandCard) => ({
        name: brandCard.brand,
        value: brandCard.totalStock,
      }))
    }

    return selectedBrandData.models.map((model) => ({
      name: model.name,
      value: model.stock,
    }))
  }, [selectedBrand, selectedBrandData, brandSummaryCards])

  const selectedBrandPieColors = useMemo(() => {
    if (selectedBrand === 'all') {
      return selectedBrandPieData.map((entry) => brandColorMap[entry.name] ?? '#94a3b8')
    }
    const shades = brandShadeMap[selectedBrandData.brand] ?? brandColors
    return selectedBrandPieData.map((_, index) => shades[index % shades.length])
  }, [selectedBrand, selectedBrandData.brand, selectedBrandPieData])

  const selectedBrandCategoryCount = selectedBrandCategoryData.length
  const selectedBrandSeriesCount = selectedBrandData.models.length

  const lowStockRows = useMemo(
    () =>
      inventoryData
        .flatMap((brandItem) =>
          brandItem.models.map((model) => {
            const status = model.stock === 0 ? 'Out of Stock' : model.stock < model.minQty ? 'Low Stock' : 'Healthy'
            return {
              itemName: model.name,
              brand: brandItem.brand,
              category: model.category,
              quantity: model.stock,
              minQuantity: model.minQty,
              shortagePercent: model.minQty > 0 ? Math.max(0, ((model.minQty - model.stock) / model.minQty) * 100) : 0,
              stockVsThresholdPercent: model.minQty > 0 ? (model.stock / model.minQty) * 100 : 100,
              status,
              color: status === 'Out of Stock' ? 'bg-rose-500' : status === 'Low Stock' ? 'bg-amber-500' : 'bg-emerald-500',
            }
          }),
        )
        .filter((row) => row.status !== 'Healthy'),
    [inventoryData],
  )

  const filteredLowStockRows = useMemo(() => {
    const text = lowStockSearchTerm.trim().toLowerCase()
    const filtered = lowStockRows.filter((row) => {
      const brandMatch = lowStockFilterBrand === 'all' || row.brand === lowStockFilterBrand
      const categoryMatch = lowStockFilterCategory === 'all' || row.category === lowStockFilterCategory
      const searchMatch = !text || row.itemName.toLowerCase().includes(text)
      return brandMatch && categoryMatch && searchMatch
    })

    return filtered.sort((left, right) => {
      if (lowStockSortBy === 'qty-asc') {
        return left.quantity - right.quantity
      }
      if (lowStockSortBy === 'qty-desc') {
        return right.quantity - left.quantity
      }
      if (lowStockSortBy === 'severity') {
        return right.shortagePercent - left.shortagePercent
      }
      return left.shortagePercent - right.shortagePercent
    })
  }, [lowStockRows, lowStockFilterBrand, lowStockFilterCategory, lowStockSearchTerm, lowStockSortBy])

  const clearLowStockFilters = () => {
    setLowStockFilterBrand('all')
    setLowStockFilterCategory('all')
    setLowStockSearchTerm('')
    setLowStockSortBy('severity')
    setShowLowStockFilters(false)
  }

  const hasLowStockFiltersActive =
    lowStockFilterBrand !== 'all' ||
    lowStockFilterCategory !== 'all' ||
    lowStockSearchTerm.trim() !== '' ||
    lowStockSortBy !== 'severity'

  const binAnalytics = useMemo(() => {
    const shelves = []
    for (let shelf = 1; shelf <= TOTAL_SHELVES; shelf += 1) {
      shelves.push({
        shelf,
        brandName: null,
        rows: Array.from({ length: ROWS_PER_SHELF }, () => ({
          used: 0,
          category: '',
          seriesName: '',
          brandName: '',
          overflowUnits: 0,
        })),
      })
    }

    const addressesBySeries = new Map()
    const occupancyByBrand = new Map()

    inventoryData.forEach((brandItem) => {
      const assignedShelfNumber = Number(brandShelfAssignments[brandItem.brand])
      const shelfRef = Number.isInteger(assignedShelfNumber)
        && assignedShelfNumber >= 1
        && assignedShelfNumber <= TOTAL_SHELVES
        ? shelves[assignedShelfNumber - 1]
        : null

      occupancyByBrand.set(
        brandItem.brand,
        brandItem.models.reduce((sum, model) => sum + Number(model.stock ?? 0), 0),
      )

      brandItem.models.forEach((model, modelIndex) => {
        if (!shelfRef || modelIndex >= ROWS_PER_SHELF) {
          addressesBySeries.set(`${brandItem.brand}::${model.name}`, [])
          return
        }

        shelfRef.brandName = brandItem.brand
        const rowRef = shelfRef.rows[modelIndex]
        const normalizedStock = Math.max(Number(model.stock ?? 0), 0)
        const allocatedUnits = Math.min(normalizedStock, ROW_CAPACITY)
        const overflowUnits = Math.max(normalizedStock - ROW_CAPACITY, 0)

        rowRef.used = allocatedUnits
        rowRef.category = model.category
        rowRef.seriesName = model.name
        rowRef.brandName = brandItem.brand
        rowRef.overflowUnits = overflowUnits

        const address = `S${String(shelfRef.shelf).padStart(2, '0')}R${String(modelIndex + 1).padStart(2, '0')}`
        addressesBySeries.set(`${brandItem.brand}::${model.name}`, [{
          address,
          units: allocatedUnits,
          overflowUnits,
        }])
      })
    })

    const totalRows = TOTAL_SHELVES * ROWS_PER_SHELF
    const usedRows = shelves.reduce(
      (sum, shelfRef) => sum + shelfRef.rows.filter((row) => row.used > 0).length,
      0,
    )

    const usedUnits = shelves.reduce(
      (sum, shelfRef) => sum + shelfRef.rows.reduce((inner, row) => inner + row.used, 0),
      0,
    )

    const totalCapacity = totalRows * ROW_CAPACITY
    const freeUnits = Math.max(totalCapacity - usedUnits, 0)

    const shelfSummaries = shelves.map((shelfRef) => {
      const usedRowsCount = shelfRef.rows.filter((row) => row.seriesName).length
      const shelfUsedUnits = shelfRef.rows.reduce((sum, row) => sum + row.used, 0)

      return {
        shelf: shelfRef.shelf,
        usedRows: usedRowsCount,
        freeRows: ROWS_PER_SHELF - usedRowsCount,
        usedUnits: shelfUsedUnits,
        freeUnits: Math.max(ROWS_PER_SHELF * ROW_CAPACITY - shelfUsedUnits, 0),
        topBrand: shelfRef.brandName,
      }
    })

    return {
      totalCapacity,
      usedUnits,
      freeUnits,
      totalRows,
      usedRows,
      freeRows: totalRows - usedRows,
      occupancyPercent: totalCapacity > 0 ? (usedUnits / totalCapacity) * 100 : 0,
      shelfSummaries,
      shelfRows: shelves.map((shelfRef) => ({
        shelf: shelfRef.shelf,
        rows: shelfRef.rows.map((rowRef, rowIndex) => ({
          rowNumber: rowIndex + 1,
          address: `S${String(shelfRef.shelf).padStart(2, '0')}R${String(rowIndex + 1).padStart(2, '0')}`,
          usedUnits: rowRef.used,
          freeUnits: Math.max(ROW_CAPACITY - rowRef.used, 0),
          occupancyPercent: ROW_CAPACITY > 0 ? (rowRef.used / ROW_CAPACITY) * 100 : 0,
          brandName: rowRef.brandName,
          category: rowRef.category,
          seriesName: rowRef.seriesName,
          overflowUnits: rowRef.overflowUnits,
        })),
      })),
      addressesBySeries,
      occupancyByBrand,
    }
  }, [inventoryData, brandShelfAssignments])

  useEffect(() => {
    if (selectedShelfNumber !== null) {
      return
    }
    const firstShelf = binAnalytics.shelfSummaries[0]?.shelf ?? null
    if (firstShelf !== null) {
      setSelectedShelfNumber(firstShelf)
    }
  }, [binAnalytics.shelfSummaries, selectedShelfNumber])

  const selectedShelfDetails = useMemo(
    () => binAnalytics.shelfRows.find((shelf) => shelf.shelf === selectedShelfNumber) ?? null,
    [binAnalytics.shelfRows, selectedShelfNumber],
  )

  const selectedShelfStats = useMemo(() => {
    if (!selectedShelfDetails) {
      return {
        usedRows: 0,
        freeRows: ROWS_PER_SHELF,
      }
    }
    const usedRows = selectedShelfDetails.rows.filter((row) => row.seriesName).length
    return {
      usedRows,
      freeRows: ROWS_PER_SHELF - usedRows,
    }
  }, [selectedShelfDetails])

  const matchingShelfNumbers = useMemo(() => {
    const query = binSearchTerm.trim().toLowerCase()
    if (!query) {
      return []
    }

    return binAnalytics.shelfRows
      .filter((shelf) => {
        const shelfCode = `S${String(shelf.shelf).padStart(2, '0')}`.toLowerCase()
        const brand = shelf.rows.find((row) => row.brandName)?.brandName?.toLowerCase() ?? ''
        const hasRowMatch = shelf.rows.some((row) => {
          const address = row.address.toLowerCase()
          const series = row.seriesName.toLowerCase()
          return address.includes(query) || series.includes(query)
        })
        return shelfCode.includes(query) || brand.includes(query) || hasRowMatch
      })
      .map((shelf) => shelf.shelf)
  }, [binAnalytics.shelfRows, binSearchTerm])

  const jumpToShelf = (shelfNumber) => {
    setSelectedShelfNumber(shelfNumber)
    setTimeout(() => {
      shelfRowDetailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
  }

  const inventoryBreakdownRows = useMemo(
    () =>
      selectedBrandData.models.map((model) => {
        const shareValue = selectedBrandTotalStock > 0 ? (model.stock / selectedBrandTotalStock) * 100 : 0
        const status = model.stock === 0 ? 'Out of Stock' : model.stock < model.minQty ? 'Low Stock' : 'Healthy'
        const addressRows = binAnalytics.addressesBySeries.get(`${model.brand ?? selectedBrandData.brand}::${model.name}`) ?? []
        return {
          ...model,
          brand: model.brand ?? selectedBrandData.brand,
          shareValue,
          status,
          addressRows,
          addressText: addressRows.length > 0 ? addressRows.map((entry) => `${entry.address} (${entry.units})`).join(', ') : 'Not allocated',
        }
      }),
    [selectedBrandData, selectedBrandTotalStock, binAnalytics.addressesBySeries],
  )

  const filteredInventoryBreakdownRows = useMemo(() => {
    const query = inventorySearchTerm.trim().toLowerCase()

    const filtered = inventoryBreakdownRows.filter((row) => {
      const matchesBrand = inventoryFilterBrand === 'all' || row.brand === inventoryFilterBrand
      const matchesCategory = inventoryFilterCategory === 'all' || row.category === inventoryFilterCategory
      const matchesStatus = inventoryFilterStatus === 'all' || row.status === inventoryFilterStatus
      const matchesSearch = !query || row.name.toLowerCase().includes(query)
      return matchesBrand && matchesCategory && matchesStatus && matchesSearch
    })

    return filtered.sort((left, right) => {
      if (inventorySortBy === 'stock-asc') {
        return left.stock - right.stock
      }
      if (inventorySortBy === 'stock-desc') {
        return right.stock - left.stock
      }
      if (inventorySortBy === 'share-asc') {
        return left.shareValue - right.shareValue
      }
      return right.shareValue - left.shareValue
    })
  }, [inventoryBreakdownRows, inventoryFilterBrand, inventoryFilterCategory, inventoryFilterStatus, inventorySearchTerm, inventorySortBy])

  const clearInventoryFilters = () => {
    setInventoryFilterBrand('all')
    setInventoryFilterCategory('all')
    setInventoryFilterStatus('all')
    setInventorySearchTerm('')
    setInventorySortBy('share-desc')
    setShowInventoryFilters(false)
  }

  const hasInventoryFiltersActive =
    inventoryFilterBrand !== 'all' ||
    inventoryFilterCategory !== 'all' ||
    inventoryFilterStatus !== 'all' ||
    inventorySearchTerm.trim() !== '' ||
    inventorySortBy !== 'share-desc'

  const selectedAddSeriesInfo = useMemo(
    () => (addItemType === 'existing-series' ? getSeriesDetails(addForm.brand, addForm.series) : null),
    [addItemType, addForm.brand, addForm.series, inventoryData],
  )

  const selectedSellSeriesInfo = useMemo(
    () => getSeriesDetails(sellForm.brand, sellForm.series),
    [sellForm.brand, sellForm.series, inventoryData],
  )

  const moveOutTransactions = useMemo(
    () => transactions.filter((entry) => entry.type === 'move-out'),
    [transactions],
  )

  const moveInTransactions = useMemo(
    () =>
      transactions.filter((entry) =>
        ['add-stock', 'new-series', 'new-brand', 'auto-order'].includes(entry.type),
      ),
    [transactions],
  )

  const weeklyInventory = useMemo(() => {
    const now = new Date()
    const dayBuckets = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(now)
      date.setHours(0, 0, 0, 0)
      date.setDate(now.getDate() - offset)
      dayBuckets.push({
        key: date.toISOString().slice(0, 10),
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        units: 0,
      })
    }

    const indexByDate = dayBuckets.reduce((accumulator, bucket, index) => {
      accumulator.set(bucket.key, index)
      return accumulator
    }, new Map())

    moveOutTransactions.forEach((entry) => {
      const dateKey = new Date(entry.timestamp).toISOString().slice(0, 10)
      const targetIndex = indexByDate.get(dateKey)
      if (targetIndex !== undefined) {
        dayBuckets[targetIndex].units += Number(entry.quantity ?? 0)
      }
    })

    return dayBuckets.map(({ day, units }) => ({ day, units }))
  }, [moveOutTransactions])

  const weeklyMovedInInventory = useMemo(() => {
    const now = new Date()
    const dayBuckets = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(now)
      date.setHours(0, 0, 0, 0)
      date.setDate(now.getDate() - offset)
      dayBuckets.push({
        key: date.toISOString().slice(0, 10),
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        units: 0,
      })
    }

    const indexByDate = dayBuckets.reduce((accumulator, bucket, index) => {
      accumulator.set(bucket.key, index)
      return accumulator
    }, new Map())

    moveInTransactions.forEach((entry) => {
      const dateKey = new Date(entry.timestamp).toISOString().slice(0, 10)
      const targetIndex = indexByDate.get(dateKey)
      if (targetIndex !== undefined) {
        dayBuckets[targetIndex].units += Number(entry.quantity ?? 0)
      }
    })

    return dayBuckets.map(({ day, units }) => ({ day, units }))
  }, [moveInTransactions])

  const binSeriesRows = useMemo(
    () =>
      inventoryData.flatMap((brandItem) =>
        brandItem.models.map((model) => {
          const addresses = binAnalytics.addressesBySeries.get(`${brandItem.brand}::${model.name}`) ?? []
          return {
            brand: brandItem.brand,
            series: model.name,
            category: model.category,
            stock: model.stock,
            addresses,
          }
        }),
      ),
    [inventoryData, binAnalytics.addressesBySeries],
  )

  const stockNotifications = useMemo(
    () =>
      lowStockRows
        .map((row) => ({
          id: `${row.brand}::${row.itemName}::${row.status}`,
          title: row.status === 'Out of Stock' ? `${row.itemName} is out of stock` : `${row.itemName} is low on stock`,
          detail: `${row.brand} • ${row.category} • ${row.quantity}/${row.minQuantity}`,
          shortagePercent: row.shortagePercent,
          status: row.status,
        }))
        .sort((left, right) => right.shortagePercent - left.shortagePercent),
    [lowStockRows],
  )

  const combinedNotifications = useMemo(() => {
    const liveAlerts = stockNotifications.map((item) => ({
      ...item,
      type: item.status === 'Out of Stock' ? 'out-of-stock' : 'low-stock',
      timestamp: null,
      read: false,
      backend: false,
    }))
    const backendAlerts = systemNotifications.map((item) => ({
      ...item,
      read: item.read ?? false,
      backend: true,
    }))
    return [...backendAlerts, ...liveAlerts].slice(0, appSettings.notificationLimit)
  }, [systemNotifications, stockNotifications, appSettings.notificationLimit])

  const unreadNotificationCount = useMemo(
    () => rawNotifications.filter((item) => !item.read).length,
    [rawNotifications],
  )

  const openNotifications = () => {
    setIsNotificationOpen((previous) => !previous)
  }

  const handleMarkNotificationRead = async (notificationId) => {
    if (!requireWriteAccess()) {
      return
    }
    setMarkingNotificationIds((previous) => [...previous, notificationId])
    try {
      await markNotificationRead(notificationId)
      await syncFromBackend()
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to mark notification as read.', true)
    } finally {
      setMarkingNotificationIds((previous) => previous.filter((id) => id !== notificationId))
    }
  }

  const handleMarkAllNotificationsRead = async () => {
    if (!requireWriteAccess()) {
      return
    }
    if (unreadNotificationCount === 0) {
      return
    }
    try {
      await markAllNotificationsRead()
      await syncFromBackend()
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to mark all notifications as read.', true)
    }
  }

  const totalSeriesCount = useMemo(
    () => inventoryData.reduce((sum, brandItem) => sum + brandItem.models.length, 0),
    [inventoryData],
  )

  const totalCategoryGroupCount = useMemo(
    () => new Set(inventoryData.flatMap((brandItem) => brandItem.models.map((model) => model.category))).size,
    [inventoryData],
  )

  const totalStockUnitCount = useMemo(
    () => inventoryData.reduce((sum, brandItem) => sum + brandItem.models.reduce((local, model) => local + model.stock, 0), 0),
    [inventoryData],
  )

  const dashboardCards = useMemo(
    () =>
      kpiCards.map((card) => {
        if (card.title === 'Total Brands') {
          const topBrands = brandSummaryCards
            .slice()
            .sort((left, right) => right.totalStock - left.totalStock)
            .slice(0, 5)
            .map((item) => item.brand)

          return {
            ...card,
            value: String(inventoryData.length),
            subtitle: topBrands.length > 0
              ? `${topBrands.join(', ')}${inventoryData.length > 5 ? ', and more…' : ''}`
              : 'Click to open brand inventory',
          }
        }
        if (card.title === 'Total Categories') {
          return {
            ...card,
            title: 'Total Series',
            value: String(totalSeriesCount),
            subtitle: `${totalCategoryGroupCount} category groups mapped (click to view)`,
          }
        }
        if (card.title === 'Total Bin Capacity Used' || card.title === 'Total Revenue So Far') {
          return {
            ...card,
            title: 'Total Bin Capacity Used',
            value: `${binAnalytics.occupancyPercent.toFixed(1)}%`,
            subtitle: `${binAnalytics.usedUnits.toLocaleString()} / ${binAnalytics.totalCapacity.toLocaleString()} units`,
          }
        }
        if (card.title === 'Total Stock Units') {
          return {
            ...card,
            value: totalStockUnitCount.toLocaleString(),
            subtitle: 'Available across all bin addresses',
          }
        }
        if (card.title === 'Low Stock Items') {
          const lowStockCount = lowStockRows.filter((row) => row.status === 'Low Stock').length
          return {
            ...card,
            value: String(lowStockCount),
            cardClass: lowStockCount > 0 ? 'border-amber-300 bg-amber-50' : undefined,
          }
        }
        if (card.title === 'Out of Stock') {
          const outOfStockCount = lowStockRows.filter((row) => row.status === 'Out of Stock').length
          return {
            ...card,
            value: String(outOfStockCount),
            cardClass: outOfStockCount > 0 ? 'border-rose-300 bg-rose-50' : undefined,
          }
        }
        return card
      }),
    [inventoryData.length, totalSeriesCount, totalCategoryGroupCount, totalStockUnitCount, lowStockRows, brandSummaryCards, binAnalytics],
  )

  const handleDashboardCardClick = (cardTitle) => {
    if (cardTitle === 'Total Bin Capacity Used' || cardTitle === 'Total Revenue So Far') {
      navigateToView('bins')
      return
    }

    if (cardTitle === 'Total Brands' || cardTitle === 'Total Series' || cardTitle === 'Total Stock Units' || cardTitle === 'Total Categories') {
      navigateToView('inventory')
      setTimeout(() => {
        inventoryBreakdownSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 0)
      return
    }

    if (cardTitle === 'Low Stock Items' || cardTitle === 'Out of Stock') {
      navigateToView('dashboard')
      setTimeout(() => {
        lowStockSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 0)
    }
  }

  const handleAddExistingSeriesStock = async () => {
    if (!requireWriteAccess()) {
      return
    }
    resetActionState()
    const quantity = Number(addForm.quantity)
    if (!addForm.brand || !addForm.series || Number.isNaN(quantity) || quantity <= 0) {
      showActionState('Select brand, series, and valid quantity.', true)
      return
    }

    const productId = productIdByBrandSeries.get(`${addForm.brand}::${addForm.series}`)
    if (!productId) {
      showActionState('Series not found for selected brand.', true)
      return
    }

    try {
      await addStock({ productId, quantity, note: 'Added stock to existing series' })
      await syncFromBackend()
      const selectedSeries = getSeriesDetails(addForm.brand, addForm.series)
      const selectedCategory = selectedSeries?.category ?? (addForm.category || getCategoriesForBrand(addForm.brand)[0] || '-')
      showActionState(`${quantity} units added to ${addForm.brand} • ${addForm.series} (${selectedCategory}).`)
      setAddForm((previous) => ({ ...previous, quantity: '' }))
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to add stock.', true)
    }
  }

  const handleAddNewSeriesToBrand = async () => {
    if (!requireWriteAccess()) {
      return
    }
    resetActionState()
    const quantity = Number(addForm.quantity)
    const seriesName = normalized(addForm.series)
    const categoryName = resolveCategoryValue(addForm.category, addForm.customCategory)
    const minQty = Number(addForm.minQty)
    const price = 1

    if (!addForm.brand || !seriesName || !categoryName || Number.isNaN(quantity) || quantity <= 0 || Number.isNaN(minQty) || minQty < 0) {
      showActionState('Provide brand, series, category, quantity, and min qty.', true)
      return
    }

    const targetBrandId = brandIdByName.get(addForm.brand)
    if (!targetBrandId) {
      showActionState('Selected brand was not found.', true)
      return
    }

    const targetBrand = inventoryData.find((brandItem) => brandItem.brand === addForm.brand)

    const alreadyExists = targetBrand.models.some(
      (model) => model.name.toLowerCase() === seriesName.toLowerCase(),
    )
    if (alreadyExists) {
      showActionState('Series already exists in this brand. Use Add Stock instead.', true)
      return
    }

    try {
      await createProduct({
        brandId: targetBrandId,
        name: seriesName,
        category: categoryName,
        stock: quantity,
        minQty,
        price,
        autoOrderEnabled: false,
        autoOrderQty: 0,
      })
      await syncFromBackend()
      showActionState(`New series ${seriesName} created in ${addForm.brand} (${categoryName}).`)
      setAddForm({ brand: addForm.brand, series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to create new series.', true)
    }
  }

  const handleCreateBrand = async () => {
    if (!requireWriteAccess()) {
      return
    }
    resetActionState()
    const quantity = Number(newBrandForm.quantity)
    const brandName = normalized(newBrandForm.brand)
    const seriesName = normalized(newBrandForm.series)
    const categoryName = resolveCategoryValue(newBrandForm.category, newBrandForm.customCategory)
    const minQty = Number(newBrandForm.minQty)
    const price = 1

    if (!brandName || !seriesName || !categoryName || Number.isNaN(quantity) || quantity <= 0 || Number.isNaN(minQty) || minQty < 0) {
      showActionState('Provide brand, series, category, quantity, and min qty.', true)
      return
    }

    const exists = inventoryData.some((brandItem) => brandItem.brand.toLowerCase() === brandName.toLowerCase())
    if (exists) {
      showActionState('Brand already exists. Use Add Items for existing brands.', true)
      return
    }

    try {
      await createBrand({
        brandName,
        initialProduct: {
          name: seriesName,
          category: categoryName,
          stock: quantity,
          minQty,
          price,
          autoOrderEnabled: false,
          autoOrderQty: 0,
        },
      })
      await syncFromBackend()
      showActionState(`Brand ${brandName} created with ${seriesName} (${categoryName}).`)
      setNewBrandForm({ brand: '', series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to create brand.', true)
    }
  }

  const handleSellStock = async () => {
    if (!requireWriteAccess()) {
      return
    }
    resetActionState()
    const quantity = Number(sellForm.quantity)
    if (!sellForm.brand || !sellForm.series || Number.isNaN(quantity) || quantity <= 0) {
      showActionState('Select brand, series, and valid moved-out quantity.', true)
      return
    }

    const brandItem = inventoryData.find((brand) => brand.brand === sellForm.brand)
    const seriesItem = brandItem?.models.find((model) => model.name === sellForm.series)
    if (!seriesItem) {
      showActionState('Series not found for selected brand.', true)
      return
    }
    if (seriesItem.stock < quantity) {
      showActionState(`Not enough stock. Available: ${seriesItem.stock}.`, true)
      return
    }

    try {
      await moveOutStock({
        productId: seriesItem.id,
        quantity,
        note: 'Moved out stock from existing series',
      })
      await syncFromBackend()
      showActionState(`${quantity} units moved out from ${sellForm.brand} • ${sellForm.series} (${seriesItem.category}).`)
      setSellForm((previous) => ({ ...previous, quantity: '' }))
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to move out stock.', true)
    }
  }

  const handleDeleteSeries = async () => {
    if (!requireWriteAccess()) {
      return
    }
    resetActionState()
    if (!deleteSeriesForm.brand || !deleteSeriesForm.series) {
      showActionState('Select brand and series to delete.', true)
      return
    }
    if (normalized(deleteSeriesForm.confirmText).toUpperCase() !== 'DELETE') {
      showActionState('Type DELETE to confirm series deletion.', true)
      return
    }

    const productId = productIdByBrandSeries.get(`${deleteSeriesForm.brand}::${deleteSeriesForm.series}`)
    if (!productId) {
      showActionState('Series not found for selected brand.', true)
      return
    }

    try {
      await deleteProduct(productId)
      await syncFromBackend()
      if (selectedBrand === deleteSeriesForm.brand) {
        setSelectedBrand('all')
      }
      showActionState(`Series ${deleteSeriesForm.series} deleted from ${deleteSeriesForm.brand}.`)
      setDeleteSeriesForm({ brand: '', series: '', confirmText: '' })
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to delete series.', true)
    }
  }

  const handleDeleteBrand = async () => {
    if (!requireWriteAccess()) {
      return
    }
    resetActionState()
    if (!deleteBrandForm.brand) {
      showActionState('Select a brand to delete.', true)
      return
    }
    if (normalized(deleteBrandForm.confirmText).toUpperCase() !== 'DELETE') {
      showActionState('Type DELETE to confirm brand deletion.', true)
      return
    }

    const brandId = brandIdByName.get(deleteBrandForm.brand)
    if (!brandId) {
      showActionState('Brand not found.', true)
      return
    }

    try {
      await deleteBrand(brandId)
      await syncFromBackend()
      if (selectedBrand === deleteBrandForm.brand) {
        setSelectedBrand('all')
      }
      showActionState(`Brand ${deleteBrandForm.brand} deleted.`)
      setDeleteBrandForm({ brand: '', confirmText: '' })
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to delete brand.', true)
    }
  }

  const getEditKey = (brandName, seriesName) => `${brandName}::${seriesName}`

  const getEditDraft = (model) => {
    const key = getEditKey(model.brand, model.name)
    return editDrafts[key] ?? {
      minQty: model.minQty,
      autoOrderEnabled: model.autoOrderEnabled,
      autoOrderQty: model.autoOrderQty,
    }
  }

  const updateEditDraft = (model, field, value) => {
    const key = getEditKey(model.brand, model.name)
    setEditDrafts((previous) => ({
      ...previous,
      [key]: {
        ...getEditDraft(model),
        [field]: value,
      },
    }))
  }

  const resetEditDraft = (model) => {
    const key = getEditKey(model.brand, model.name)
    setEditDrafts((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  const saveEditDraft = async (model) => {
    if (!requireWriteAccess()) {
      return
    }
    resetActionState()
    const key = getEditKey(model.brand, model.name)
    const draft = getEditDraft(model)
    const minQty = Number(draft.minQty)
    const autoOrderQty = Number(draft.autoOrderQty)

    if (Number.isNaN(minQty) || minQty < 0 || Number.isNaN(autoOrderQty) || autoOrderQty < 0) {
      showActionState('Provide valid minimum quantity and auto-order quantity.', true)
      return
    }

    try {
      await updateProduct(model.id, {
        name: model.name,
        category: model.category,
        minQty,
        price: model.price,
        autoOrderEnabled: draft.autoOrderEnabled,
        autoOrderQty,
      })
      await syncFromBackend()
      showActionState(`Saved changes for ${model.brand} • ${model.name}.`)
      setEditDrafts((previous) => {
        const next = { ...previous }
        delete next[key]
        return next
      })
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to save product changes.', true)
    }
  }

  if (!isLoggedIn) {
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
                setAuthError('')
              }}
              className={`rounded-md px-3 py-1.5 text-sm ${authMode === 'signin' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthMode('signup')
                setAuthError('')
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

  return (
    <div className={`min-h-screen ${isDarkMode ? 'theme-dark bg-slate-950 text-slate-100' : 'bg-[#f6f8f7] text-slate-700'}`}>
      {isSyncing && (
        <div className="fixed right-4 top-4 z-[70] rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white shadow-lg">
          Syncing with backend...
        </div>
      )}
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

      <main className={`p-5 transition-all ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
        <header className="mb-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
          <div>
            <p className="text-sm font-semibold text-slate-800">Team A</p>
            <p className="text-xs text-slate-400">Inventory monitoring and replenishment insights</p>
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

        {isGuestMode && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800">
            Guest mode is active. You can view all data, but create/update/delete actions are disabled.
          </div>
        )}

        {activeView === 'dashboard' && (
          <>
            <section className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.12fr_1.88fr]">
              <div className="grid grid-cols-3 gap-3">
                {dashboardCards.map((card) => {
                  const Icon = card.icon
                  return (
                    <article
                      key={card.title}
                      onClick={() => handleDashboardCardClick(card.title)}
                      className={`cursor-pointer rounded-2xl border p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 ${card.cardClass ?? 'border-slate-200 bg-white'}`}
                    >
                      <div className={`mb-4 grid h-10 w-10 place-items-center rounded-full ${card.iconTone}`}>
                        <Icon />
                      </div>
                      <h3 className="text-xl font-bold tracking-tight text-slate-800">{card.value}</h3>
                      <p className="mt-1 text-xs font-semibold text-slate-500">{card.title}</p>
                      {card.subtitle && (
                        <p className="mt-1 text-[11px] text-slate-400">{card.subtitle}</p>
                      )}
                    </article>
                  )
                })}
              </div>

              <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
                <h3 className="mb-3 text-sm font-semibold text-slate-700">Weekly Stock Moved Out</h3>
                <div className="h-[240px]">
                  <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
                    <LazyWeeklyStockChart weeklyInventory={weeklyInventory} yAxisTicks={yAxisTicks} />
                  </Suspense>
                </div>
                <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">Weekly Stock Moved In</h3>
                <div className="h-[220px]">
                  <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
                    <LazyWeeklyStockChart weeklyInventory={weeklyMovedInInventory} yAxisTicks={yAxisTicks} />
                  </Suspense>
                </div>
              </article>
            </section>

            <section ref={lowStockSectionRef} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700">Low Stock Items</h3>
                <div className="flex items-center gap-2">
                  <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50">
                    See All
                  </button>
                  <button
                    onClick={() => {
                      if (showLowStockFilters || hasLowStockFiltersActive) {
                        clearLowStockFilters()
                        return
                      }
                      setShowLowStockFilters(true)
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {showLowStockFilters || hasLowStockFiltersActive ? 'Remove Filters' : 'Filter / Sort'}
                  </button>
                </div>
              </div>

              {showLowStockFilters && (
                <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-4">
                  <select
                    value={lowStockFilterBrand}
                    onChange={(event) => setLowStockFilterBrand(event.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="all">All Brands</option>
                    {brandNames.map((brandName) => (
                      <option key={brandName} value={brandName}>
                        {brandName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={lowStockFilterCategory}
                    onChange={(event) => setLowStockFilterCategory(event.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="all">All Categories</option>
                    {categoryOptions.map((categoryName) => (
                      <option key={categoryName} value={categoryName}>
                        {categoryName}
                      </option>
                    ))}
                  </select>

                  <input
                    value={lowStockSearchTerm}
                    onChange={(event) => setLowStockSearchTerm(event.target.value)}
                    placeholder="Search series"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />

                  <select
                    value={lowStockSortBy}
                    onChange={(event) => setLowStockSortBy(event.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="severity">Sort by Shortage % (High to Low)</option>
                    <option value="severity-asc">Sort by Shortage % (Low to High)</option>
                    <option value="qty-asc">Quantity: Low to High</option>
                    <option value="qty-desc">Quantity: High to Low</option>
                  </select>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                      {[
                        'Item Name',
                        'Brand',
                        'Category',
                        'Current Quantity',
                        'Min Quantity',
                        'Bin Address',
                        'Status',
                        'Action',
                      ].map((header) => (
                        <th key={header} className="px-3 py-3 font-medium">
                          <span className="inline-flex items-center gap-1.5">
                            {header}
                            {['Item Name', 'Brand', 'Category', 'Current Quantity', 'Min Quantity', 'Status'].includes(header) && (
                              <ChevronSortIcon />
                            )}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-sm text-slate-600">
                    {filteredLowStockRows.map((row) => (
                      <tr key={row.itemName} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60">
                        <td className="px-3 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className={`h-7 w-7 rounded-full ${row.color}`} />
                            <span className="font-medium text-slate-700">{row.itemName}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3.5">{row.brand}</td>
                        <td className="px-3 py-3.5">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500">
                            {row.category}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 font-medium text-slate-700">{row.quantity}</td>
                        <td className="px-3 py-3.5">{row.minQuantity}</td>
                        <td className="px-3 py-3.5 text-xs text-slate-500">
                          {(binAnalytics.addressesBySeries.get(`${row.brand}::${row.itemName}`) ?? [])
                            .map((entry) => `${entry.address} (${entry.units})`)
                            .join(', ') || 'Not allocated'}
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="mb-1 text-[11px] text-slate-500">
                            Shortage: {row.shortagePercent.toFixed(1)}%
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                              row.status === 'Out of Stock'
                                ? 'border-rose-300 bg-rose-50 text-rose-700'
                                : 'border-amber-300 bg-amber-50 text-amber-700'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <button
                            onClick={() => {
                              if (!canManageInventory) {
                                showActionState('Guest mode is read-only. Sign in with an account for full access.', true)
                                return
                              }
                              resetActionState()
                              navigateToView('add-items')
                              setAddMode('item')
                              setAddItemType('existing-series')
                              setAddForm({
                                brand: row.brand,
                                series: row.itemName,
                                category: row.category,
                                customCategory: '',
                                quantity: '',
                                minQty: '',
                                price: '1',
                              })
                            }}
                            disabled={!canManageInventory}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-600"
                          >
                            <ReorderSmallIcon />
                            Take Action
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredLowStockRows.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-3 py-6 text-center text-sm text-slate-400">
                          No low-stock rows match your current filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeView === 'inventory' && (
          <>
            <section className="mb-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-emerald-50/40 p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
              <h3 className="text-base font-semibold text-slate-800">View Inventory by Brand</h3>
              <p className="mt-1 text-xs text-slate-500">Select a brand to inspect categories, stock distribution, and model-level percentage share.</p>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                {brandSummaryCards.map((brandCard) => {
                  const isSelected = selectedBrand === brandCard.brand
                  return (
                    <button
                      key={brandCard.brand}
                      onClick={() => setSelectedBrand((previous) => (previous === brandCard.brand ? 'all' : brandCard.brand))}
                      className={`rounded-lg border px-3 py-2.5 text-left transition ${
                        isSelected
                          ? 'border-emerald-300 bg-emerald-50/80 shadow-[0_3px_10px_rgba(16,185,129,0.12)]'
                          : 'border-slate-200 bg-white/95 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">{brandCard.brand}</p>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          {brandCard.totalStock} units
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                        <span>Categories: <span className="font-semibold text-slate-700">{brandCard.categories}</span></span>
                        <span>Series: <span className="font-semibold text-slate-700">{brandCard.totalSeries}</span></span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-800">{selectedBrandData.brand}, {selectedBrandCategoryCount} categories</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedBrand === 'all'
                      ? 'Showing total inventory data across all brands by default.'
                      : 'Showing selected brand inventory analytics and stock distribution.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    Total Stock: {selectedBrandTotalStock}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Total Series: {selectedBrandSeriesCount}
                  </span>
                  {selectedBrand !== 'all' && (
                    <button
                      onClick={() => setSelectedBrand('all')}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Show Total Inventory
                    </button>
                  )}
                </div>
              </div>
            </section>

            <section className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
                <h3 className="text-sm font-semibold text-slate-700">{selectedBrandData.brand} Category Stock</h3>
                <p className="mt-1 text-xs text-slate-500">Interactive bar chart showing total stock per category.</p>
                <div className="mt-3 h-[300px]">
                  <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
                    <LazyCategoryStockBarChart data={selectedBrandCategoryData} />
                  </Suspense>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
                <h3 className="text-sm font-semibold text-slate-700">
                  {selectedBrand === 'all' ? 'All Brands Stock Share' : `${selectedBrandData.brand} Series Share`}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedBrand === 'all'
                    ? `Pie chart of brand contribution to total inventory (${selectedBrandTotalStock} units).`
                    : `Pie chart of series contribution to ${selectedBrandData.brand} stock (${selectedBrandTotalStock} units).`}
                </p>
                <div className="mt-3 h-[300px]">
                  <Suspense fallback={<div className="grid h-full place-items-center text-xs text-slate-400">Loading chart...</div>}>
                    <LazyStockSharePieChart
                      selectedBrandPieData={selectedBrandPieData}
                      selectedBrandPieColors={selectedBrandPieColors}
                      selectedBrandTotalStock={selectedBrandTotalStock}
                    />
                  </Suspense>
                </div>
              </article>
            </section>

            <section ref={inventoryBreakdownSectionRef} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700">{selectedBrandData.brand} Series Inventory Breakdown</h3>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Total: {selectedBrandTotalStock} units</span>
                  <button
                    onClick={() => {
                      if (showInventoryFilters || hasInventoryFiltersActive) {
                        clearInventoryFilters()
                        return
                      }
                      setShowInventoryFilters(true)
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {showInventoryFilters || hasInventoryFiltersActive ? 'Remove Filters' : 'Filter / Sort'}
                  </button>
                </div>
              </div>

              {showInventoryFilters && (
                <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-4">
                  <select
                    value={inventoryFilterBrand}
                    onChange={(event) => setInventoryFilterBrand(event.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="all">All Brands</option>
                    {brandNames.map((brandName) => (
                      <option key={brandName} value={brandName}>
                        {brandName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={inventoryFilterCategory}
                    onChange={(event) => setInventoryFilterCategory(event.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="all">All Categories</option>
                    {categoryOptions.map((categoryName) => (
                      <option key={categoryName} value={categoryName}>
                        {categoryName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={inventoryFilterStatus}
                    onChange={(event) => setInventoryFilterStatus(event.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="all">All Status</option>
                    <option value="Healthy">Healthy</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>

                  <input
                    value={inventorySearchTerm}
                    onChange={(event) => setInventorySearchTerm(event.target.value)}
                    placeholder="Search series"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />

                  <select
                    value={inventorySortBy}
                    onChange={(event) => setInventorySortBy(event.target.value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="share-desc">Share: High to Low</option>
                    <option value="share-asc">Share: Low to High</option>
                    <option value="stock-asc">Stock: Low to High</option>
                    <option value="stock-desc">Stock: High to Low</option>
                  </select>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm text-slate-600">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                      <th className="px-3 py-2.5">Brand</th>
                      <th className="px-3 py-2.5">Series</th>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5">Address</th>
                      <th className="px-3 py-2.5">Stock Units</th>
                      <th className="px-3 py-2.5">Min Qty</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventoryBreakdownRows.map((model) => {
                      const share = model.shareValue.toFixed(1)
                      return (
                        <tr key={model.name} className="border-b border-slate-100 last:border-b-0">
                          <td className="px-3 py-2.5">{model.brand}</td>
                          <td className="px-3 py-2.5 font-medium text-slate-700">{model.name}</td>
                          <td className="px-3 py-2.5">{model.category}</td>
                          <td className="px-3 py-2.5 text-xs text-slate-500">{model.addressText}</td>
                          <td className="px-3 py-2.5">{model.stock}</td>
                          <td className="px-3 py-2.5">{model.minQty}</td>
                          <td className="px-3 py-2.5">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                                model.status === 'Out of Stock'
                                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                                  : model.status === 'Low Stock'
                                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                                    : 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {model.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">{share}%</td>
                        </tr>
                      )
                    })}
                    {filteredInventoryBreakdownRows.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-3 py-6 text-center text-sm text-slate-400">
                          No rows match your current filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeView === 'add-items' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
            <h3 className="text-base font-semibold text-slate-800">Add Inventory</h3>
            <p className="mt-1 text-sm text-slate-500">Choose whether to add stock/series under an existing brand or create a completely new brand.</p>

            <div className="mt-4 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              <button
                onClick={() => {
                  setAddMode('item')
                  resetActionState()
                }}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  addMode === 'item' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Add Items
              </button>
              <button
                onClick={() => {
                  setAddMode('brand')
                  resetActionState()
                }}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  addMode === 'brand' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Add Brand
              </button>
            </div>

            {addMode === 'item' && (
              <div className="mt-5 space-y-4">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                  <button
                    onClick={() => {
                      setAddItemType('existing-series')
                      setAddForm((previous) => ({ ...previous, series: '', category: '', quantity: '' }))
                      resetActionState()
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs ${
                      addItemType === 'existing-series' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Add Stock to Existing Series
                  </button>
                  <button
                    onClick={() => {
                      setAddItemType('new-series')
                      setAddForm((previous) => ({ ...previous, series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' }))
                      resetActionState()
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs ${
                      addItemType === 'new-series' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Add New Series in Existing Brand
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                  <select
                    value={addForm.brand}
                    onChange={(event) =>
                      setAddForm({ brand: event.target.value, series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select Brand</option>
                    {brandNames.map((brandName) => (
                      <option key={brandName} value={brandName}>
                        {brandName}
                      </option>
                    ))}
                  </select>

                  {addItemType === 'existing-series' ? (
                    <select
                      value={addForm.series}
                      onChange={(event) => {
                        const selectedSeriesName = event.target.value
                        setAddForm((previous) => ({
                          ...previous,
                          series: selectedSeriesName,
                          category: getCategoryForSeries(previous.brand, selectedSeriesName),
                        }))
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      disabled={!addForm.brand}
                    >
                      <option value="">Select Series</option>
                      {getSeriesForBrand(addForm.brand).map((seriesName) => (
                        <option key={seriesName} value={seriesName}>
                          {seriesName}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={addForm.series}
                      onChange={(event) =>
                        setAddForm((previous) => ({ ...previous, series: event.target.value }))
                      }
                      placeholder="New Series Name"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  )}

                  {addItemType === 'new-series' ? (
                    <select
                      value={addForm.category}
                      onChange={(event) =>
                        setAddForm((previous) => ({ ...previous, category: event.target.value }))
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="">Select Category</option>
                      {categoryOptions.map((categoryName) => (
                        <option key={categoryName} value={categoryName}>
                          {categoryName}
                        </option>
                      ))}
                      <option value="__custom__">+ Add New Category</option>
                    </select>
                  ) : (
                    <select
                      value={addForm.category}
                      onChange={(event) =>
                        setAddForm((previous) => ({ ...previous, category: event.target.value }))
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      disabled={!addForm.brand}
                    >
                      <option value="">Series Category</option>
                      {getCategoriesForBrand(addForm.brand).map((categoryName) => (
                        <option key={categoryName} value={categoryName}>
                          {categoryName}
                        </option>
                      ))}
                    </select>
                  )}

                  {addItemType === 'new-series' && addForm.category === '__custom__' && (
                    <input
                      value={addForm.customCategory}
                      onChange={(event) =>
                        setAddForm((previous) => ({ ...previous, customCategory: event.target.value }))
                      }
                      placeholder="Custom Category"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  )}

                  <input
                    type="number"
                    min="1"
                    value={addForm.quantity}
                    onChange={(event) =>
                      setAddForm((previous) => ({ ...previous, quantity: event.target.value }))
                    }
                    placeholder="Quantity"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />

                  {addItemType === 'new-series' && (
                    <>
                      <input
                        type="number"
                        min="0"
                        value={addForm.minQty}
                        onChange={(event) =>
                          setAddForm((previous) => ({ ...previous, minQty: event.target.value }))
                        }
                        placeholder="Min Quantity"
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </>
                  )}
                </div>

                <button
                  onClick={addItemType === 'existing-series' ? handleAddExistingSeriesStock : handleAddNewSeriesToBrand}
                  disabled={!canManageInventory}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
                >
                  {addItemType === 'existing-series' ? 'Add Stock' : 'Create Series & Add Stock'}
                </button>

                {addItemType === 'existing-series' && selectedAddSeriesInfo && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs text-emerald-800">
                    <p className="font-semibold">{selectedAddSeriesInfo.brand} • {selectedAddSeriesInfo.series} ({selectedAddSeriesInfo.category})</p>
                    <p className="mt-1">Current Stock: {selectedAddSeriesInfo.stock} • Minimum Qty: {selectedAddSeriesInfo.minQty}</p>
                  </div>
                )}
              </div>
            )}

            {addMode === 'brand' && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                  <input
                    value={newBrandForm.brand}
                    onChange={(event) =>
                      setNewBrandForm((previous) => ({ ...previous, brand: event.target.value }))
                    }
                    placeholder="Brand Name"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    value={newBrandForm.series}
                    onChange={(event) =>
                      setNewBrandForm((previous) => ({ ...previous, series: event.target.value }))
                    }
                    placeholder="Initial Series"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  <select
                    value={newBrandForm.category}
                    onChange={(event) =>
                      setNewBrandForm((previous) => ({ ...previous, category: event.target.value }))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select Category</option>
                    {categoryOptions.map((categoryName) => (
                      <option key={categoryName} value={categoryName}>
                        {categoryName}
                      </option>
                    ))}
                    <option value="__custom__">+ Add New Category</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={newBrandForm.quantity}
                    onChange={(event) =>
                      setNewBrandForm((previous) => ({ ...previous, quantity: event.target.value }))
                    }
                    placeholder="Initial Stock"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  {newBrandForm.category === '__custom__' && (
                    <input
                      value={newBrandForm.customCategory}
                      onChange={(event) =>
                        setNewBrandForm((previous) => ({ ...previous, customCategory: event.target.value }))
                      }
                      placeholder="Custom Category"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    />
                  )}
                  <input
                    type="number"
                    min="0"
                    value={newBrandForm.minQty}
                    onChange={(event) =>
                      setNewBrandForm((previous) => ({ ...previous, minQty: event.target.value }))
                    }
                    placeholder="Min Quantity"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  onClick={handleCreateBrand}
                  disabled={!canManageInventory}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-300"
                >
                  Create Brand
                </button>
              </div>
            )}

            {actionError && (
              <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{actionError}</p>
            )}
            {actionMessage && (
              <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{actionMessage}</p>
            )}
          </section>
        )}

        {activeView === 'sell-items' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
            <h3 className="text-base font-semibold text-slate-800">Move Out & Delete Operations</h3>
            <p className="mt-1 text-sm text-slate-500">Move out inventory units safely, or delete a series/brand with explicit confirmation.</p>

            <div className="mt-4 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              <button
                onClick={() => {
                  setSellMode('sell-stock')
                  resetActionState()
                }}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  sellMode === 'sell-stock' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Move Out Stock
              </button>
              <button
                onClick={() => {
                  setSellMode('delete')
                  resetActionState()
                }}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  sellMode === 'delete' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Delete
              </button>
            </div>

            {sellMode === 'sell-stock' && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                  <select
                    value={sellForm.brand}
                    onChange={(event) =>
                      setSellForm({ brand: event.target.value, series: '', quantity: '' })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select Brand</option>
                    {brandNames.map((brandName) => (
                      <option key={brandName} value={brandName}>
                        {brandName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={sellForm.series}
                    onChange={(event) =>
                      setSellForm((previous) => ({ ...previous, series: event.target.value }))
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    disabled={!sellForm.brand}
                  >
                    <option value="">Select Series</option>
                    {getSeriesForBrand(sellForm.brand).map((seriesName) => (
                      <option key={seriesName} value={seriesName}>
                        {seriesName}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    value={sellForm.quantity}
                    onChange={(event) =>
                      setSellForm((previous) => ({ ...previous, quantity: event.target.value }))
                    }
                    placeholder="Moved Out Quantity"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  onClick={handleSellStock}
                  disabled={!canManageInventory}
                  className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-amber-300"
                >
                  Move Out Stock
                </button>

                {selectedSellSeriesInfo && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs text-emerald-800">
                    <p className="font-semibold">{selectedSellSeriesInfo.brand} • {selectedSellSeriesInfo.series} ({selectedSellSeriesInfo.category})</p>
                    <p className="mt-1">Current Stock: {selectedSellSeriesInfo.stock} • Minimum Qty: {selectedSellSeriesInfo.minQty}</p>
                  </div>
                )}
              </div>
            )}

            {sellMode === 'delete' && (
              <div className="mt-5 space-y-4">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                  <button
                    onClick={() => {
                      setDeleteTarget('series')
                      resetActionState()
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs ${
                      deleteTarget === 'series' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Delete Series
                  </button>
                  <button
                    onClick={() => {
                      setDeleteTarget('brand')
                      resetActionState()
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs ${
                      deleteTarget === 'brand' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Delete Brand
                  </button>
                </div>

                {deleteTarget === 'series' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      <select
                        value={deleteSeriesForm.brand}
                        onChange={(event) =>
                          setDeleteSeriesForm({ brand: event.target.value, series: '', confirmText: '' })
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      >
                        <option value="">Select Brand</option>
                        {brandNames.map((brandName) => (
                          <option key={brandName} value={brandName}>
                            {brandName}
                          </option>
                        ))}
                      </select>

                      <select
                        value={deleteSeriesForm.series}
                        onChange={(event) =>
                          setDeleteSeriesForm((previous) => ({ ...previous, series: event.target.value }))
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        disabled={!deleteSeriesForm.brand}
                      >
                        <option value="">Select Series</option>
                        {getSeriesForBrand(deleteSeriesForm.brand).map((seriesName) => (
                          <option key={seriesName} value={seriesName}>
                            {seriesName}
                          </option>
                        ))}
                      </select>

                      <input
                        value={deleteSeriesForm.confirmText}
                        onChange={(event) =>
                          setDeleteSeriesForm((previous) => ({ ...previous, confirmText: event.target.value }))
                        }
                        placeholder="Type DELETE"
                        className="rounded-lg border border-rose-200 px-3 py-2 text-sm"
                      />
                    </div>

                    <button
                      onClick={handleDeleteSeries}
                      disabled={!canManageInventory}
                      className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-rose-300"
                    >
                      Confirm Delete Series
                    </button>
                  </div>
                )}

                {deleteTarget === 'brand' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <select
                        value={deleteBrandForm.brand}
                        onChange={(event) =>
                          setDeleteBrandForm((previous) => ({ ...previous, brand: event.target.value }))
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      >
                        <option value="">Select Brand</option>
                        {brandNames.map((brandName) => (
                          <option key={brandName} value={brandName}>
                            {brandName}
                          </option>
                        ))}
                      </select>

                      <input
                        value={deleteBrandForm.confirmText}
                        onChange={(event) =>
                          setDeleteBrandForm((previous) => ({ ...previous, confirmText: event.target.value }))
                        }
                        placeholder="Type DELETE"
                        className="rounded-lg border border-rose-200 px-3 py-2 text-sm"
                      />
                    </div>

                    <button
                      onClick={handleDeleteBrand}
                      disabled={!canManageInventory}
                      className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-rose-300"
                    >
                      Confirm Delete Brand
                    </button>
                  </div>
                )}
              </div>
            )}

            {actionError && (
              <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{actionError}</p>
            )}
            {actionMessage && (
              <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{actionMessage}</p>
            )}
          </section>
        )}

        {activeView === 'transactions' && (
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
        )}

        {activeView === 'edit-auto-order' && (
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
        )}

        {activeView === 'bins' && (
          <>
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
              <h3 className="text-base font-semibold text-slate-800">Bin Space Overview</h3>
              <p className="mt-1 text-sm text-slate-500">Warehouse model: {TOTAL_SHELVES} shelves × {ROWS_PER_SHELF} rows each × {ROW_CAPACITY.toLocaleString()} units per row.</p>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <p className="text-xs text-slate-500">Total Capacity</p>
                  <p className="text-sm font-semibold text-slate-700">{binAnalytics.totalCapacity.toLocaleString()} units</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <p className="text-xs text-slate-500">Used Units</p>
                  <p className="text-sm font-semibold text-slate-700">{binAnalytics.usedUnits.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <p className="text-xs text-slate-500">Free Units</p>
                  <p className="text-sm font-semibold text-slate-700">{binAnalytics.freeUnits.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <p className="text-xs text-slate-500">Occupancy</p>
                  <p className="text-sm font-semibold text-slate-700">{binAnalytics.occupancyPercent.toFixed(1)}%</p>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
                <h3 className="text-sm font-semibold text-slate-700">Shelf Occupancy Map</h3>
                <p className="mt-1 text-xs text-slate-500">Each tile is one shelf. Click a shelf to inspect all 10 rows and exact assignments.</p>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    value={binSearchTerm}
                    onChange={(event) => setBinSearchTerm(event.target.value)}
                    placeholder="Search shelf, brand, address, or series (e.g. S01, Redmi, S01R04)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    onClick={() => {
                      if (matchingShelfNumbers.length > 0) {
                        jumpToShelf(matchingShelfNumbers[0])
                      }
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Go
                  </button>
                </div>
                {binSearchTerm.trim() !== '' && (
                  <p className="mt-2 text-[11px] text-slate-500">
                    {matchingShelfNumbers.length > 0
                      ? `${matchingShelfNumbers.length} shelf match(es) highlighted.`
                      : 'No shelf matches found.'}
                  </p>
                )}
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {binAnalytics.shelfSummaries.map((shelf) => {
                    const ratio = shelf.usedRows / ROWS_PER_SHELF
                    const tone = ratio === 0
                      ? 'bg-slate-100 text-slate-500'
                      : ratio < 0.4
                        ? 'bg-emerald-100 text-emerald-800'
                        : ratio < 0.8
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'

                    const isSelected = selectedShelfNumber === shelf.shelf
                    const isSearchMatch = matchingShelfNumbers.includes(shelf.shelf)

                    return (
                      <button
                        key={shelf.shelf}
                        onClick={() => jumpToShelf(shelf.shelf)}
                        className={`rounded-lg border p-2 text-left transition hover:-translate-y-0.5 ${tone} ${isSelected ? 'ring-2 ring-emerald-400 border-emerald-300' : 'border-slate-200'} ${isSearchMatch ? 'outline outline-2 outline-offset-1 outline-indigo-300' : ''}`}
                      >
                        <p className="text-[11px] font-semibold">S{String(shelf.shelf).padStart(2, '0')}</p>
                        <p className="text-[10px]">Rows: {shelf.usedRows}/{ROWS_PER_SHELF}</p>
                        <p className="mt-1 text-[10px]">{shelf.topBrand ? shelf.topBrand : 'Unassigned'}</p>
                      </button>
                    )
                  })}
                </div>
              </article>

              <article ref={shelfRowDetailsRef} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
                <h3 className="text-sm font-semibold text-slate-700">
                  {selectedShelfDetails ? `Shelf S${String(selectedShelfDetails.shelf).padStart(2, '0')} Row Details` : 'Rows Usage Summary'}
                </h3>
                <div className="mt-3 space-y-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Used Rows: <span className="font-semibold text-slate-700">{selectedShelfStats.usedRows}</span> / {ROWS_PER_SHELF}
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Free Rows: <span className="font-semibold text-slate-700">{selectedShelfStats.freeRows}</span>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Shelf Fullness Trigger: each row max {ROW_CAPACITY.toLocaleString()} units.
                  </div>
                </div>

                {selectedShelfDetails && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs text-slate-500">
                      Assigned Brand: <span className="font-semibold text-slate-700">{selectedShelfDetails.rows.find((row) => row.brandName)?.brandName ?? 'Unassigned'}</span>
                    </p>
                    <div className="grid grid-cols-1 gap-2 max-h-[460px] overflow-y-auto pr-1">
                      {selectedShelfDetails.rows.map((row) => (
                        <article key={row.address} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-slate-700">R{String(row.rowNumber).padStart(2, '0')} • {row.address}</p>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600">{row.occupancyPercent.toFixed(1)}% full</span>
                          </div>
                          <div className="mt-2 h-2 w-full rounded-full bg-slate-200">
                            <div
                              className={`h-2 rounded-full ${row.occupancyPercent >= 90 ? 'bg-rose-500' : row.occupancyPercent >= 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(row.occupancyPercent, 100)}%` }}
                            />
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                            <p>Used: <span className="font-semibold text-slate-700">{row.usedUnits.toLocaleString()}</span></p>
                            <p>Free: <span className="font-semibold text-slate-700">{row.freeUnits.toLocaleString()}</span></p>
                          </div>
                          <p className="mt-2 text-[11px] text-slate-600">
                            {row.seriesName
                              ? `${row.brandName} • ${row.seriesName} (${row.category})`
                              : 'Empty'}
                          </p>
                          {row.overflowUnits > 0 && (
                            <p className="mt-1 text-[11px] text-rose-600">Overflow not placed: {row.overflowUnits.toLocaleString()} units</p>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            </section>

            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700">Quick Shelf Jump</h3>
                <span className="text-xs text-slate-400">Search result shortcuts</span>
              </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Type in search above to highlight shelves, then jump instantly to row details.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(matchingShelfNumbers.length > 0 ? matchingShelfNumbers : binAnalytics.shelfSummaries.slice(0, 10).map((shelf) => shelf.shelf)).map((shelfNumber) => (
                      <button
                        key={`jump-${shelfNumber}`}
                        onClick={() => jumpToShelf(shelfNumber)}
                        className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                      >
                        S{String(shelfNumber).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                </div>
            </section>
          </>
        )}

        {activeView === 'settings' && (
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
        )}

        {activeView === 'help' && (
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
        )}

        {activeView !== 'dashboard' && activeView !== 'inventory' && activeView !== 'add-items' && activeView !== 'sell-items' && activeView !== 'edit-auto-order' && activeView !== 'transactions' && activeView !== 'bins' && activeView !== 'settings' && activeView !== 'help' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_3px_12px_rgba(15,23,42,0.04)]">
            <h3 className="text-base font-semibold text-slate-800">{menuItems.find((item) => item.key === activeView)?.name}</h3>
            <p className="mt-2 text-sm text-slate-500">This section is ready for the next phase. `Dashboard`, `View Inventory`, `Add Items`, and `Move Out Items` are interactive now.</p>
          </section>
        )}
      </main>
    </div>
  )
}

function IconButton({ children, onClick, title, className = '' }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 ${className}`}
    >
      {children}
    </button>
  )
}

function LogoIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <path d="M13 17h8" />
      <path d="M17 13v8" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h10" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5" />
      <path d="M12 19.5V22" />
      <path d="M2 12h2.5" />
      <path d="M19.5 12H22" />
      <path d="m4.9 4.9 1.8 1.8" />
      <path d="m17.3 17.3 1.8 1.8" />
      <path d="m17.3 6.7 1.8-1.8" />
      <path d="m4.9 19.1 1.8-1.8" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M15 17H5l1.4-1.4A2 2 0 0 0 7 14.2V11a5 5 0 1 1 10 0v3.2a2 2 0 0 0 .6 1.4L19 17h-4" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-slate-400">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function ChevronSortIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-slate-300">
      <path d="m8 10 4-4 4 4" />
      <path d="m16 14-4 4-4-4" />
    </svg>
  )
}

function AddItemIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 5v14" />
      <path d="M5 12h14" />
      <rect x="4" y="4" width="16" height="16" rx="2.2" />
    </svg>
  )
}

function SellItemIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 7h14" />
      <path d="M5 12h9" />
      <path d="M5 17h14" />
      <path d="m16 10 3 2-3 2" />
    </svg>
  )
}

function TransactionIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h11" />
      <path d="m12 4 3 3-3 3" />
      <path d="M20 17H9" />
      <path d="m12 14-3 3 3 3" />
    </svg>
  )
}

function RevenueIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 18h16" />
      <path d="M7 18v-5" />
      <path d="M12 18v-9" />
      <path d="M17 18v-12" />
    </svg>
  )
}

function EditAutoOrderIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 20h16" />
      <path d="M7 16h10" />
      <path d="m14 4 6 6" />
      <path d="m13 5-8 8-1 4 4-1 8-8" />
    </svg>
  )
}

function AuthIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 17 5 12l5-5" />
      <path d="M5 12h10" />
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
    </svg>
  )
}

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="8" height="8" rx="1.4" />
      <rect x="13" y="3" width="8" height="5" rx="1.4" />
      <rect x="13" y="10" width="8" height="11" rx="1.4" />
      <rect x="3" y="13" width="8" height="8" rx="1.4" />
    </svg>
  )
}

function ItemsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7.5 12 4l8 3.5-8 3.5L4 7.5Z" />
      <path d="M4 7.5V16l8 4 8-4V7.5" />
      <path d="M12 11v9" />
    </svg>
  )
}

function CategoryIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h7v6H4z" />
      <path d="M13 7h7v4h-7z" />
      <path d="M13 13h7v4h-7z" />
      <path d="M4 15h7v2H4z" />
    </svg>
  )
}

function StockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
      <path d="M8 4v4" />
      <path d="M16 10v4" />
      <path d="M12 16v4" />
    </svg>
  )
}

function ReorderIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 4v6h6" />
      <path d="M20 20v-6h-6" />
      <path d="M5.5 14A7 7 0 0 0 17 18.5" />
      <path d="M18.5 10A7 7 0 0 0 7 5.5" />
    </svg>
  )
}

function SupplierIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 20h18" />
      <path d="M5 20V8l7-4 7 4v12" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  )
}

function ReportIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v5h4" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h.1a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  )
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.7-1.5 1.2-1.5 2.5" />
      <circle cx="12" cy="17" r=".6" fill="currentColor" stroke="none" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m12 3 9 16H3z" />
      <path d="M12 9v4" />
      <circle cx="12" cy="16" r=".7" fill="currentColor" stroke="none" />
    </svg>
  )
}

function WarningIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7 7h10v10H7z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="16.5" r=".7" fill="currentColor" stroke="none" />
    </svg>
  )
}

function ReorderSmallIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </svg>
  )
}

export default DashboardApp
