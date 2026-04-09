// ---------------------------------------------------------------------------
// useInventoryData — backend sync, derived computations, notifications,
//   weekly charts, bin analytics, KPI cards, low-stock, inventory breakdown.
// ---------------------------------------------------------------------------
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  fetchProducts,
  fetchTransactions,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../api/inventoryApi'
import {
  readStoredBrandShelfAssignments,
  readStoredAppSettings,
  writeStoredBrandShelfAssignments,
  writeStoredAppSettings,
} from '../utils/localStorage'
import {
  toInventoryData,
  toTransactionType,
  toNotificationType,
  toLocalDateKey,
} from '../utils/transforms'
import {
  defaultCategoryOptions,
  TOTAL_SHELVES,
  ROWS_PER_SHELF,
  ROW_CAPACITY,
} from '../utils/constants'
import { kpiCards } from '../features/dashboard/config/kpiCards'

export default function useInventoryData({ appSettings, showActionState, canManageInventory }) {
  const storedAppSettings = readStoredAppSettings()

  const [inventoryData, setInventoryData] = useState([])
  const [transactions, setTransactions] = useState([])
  const [rawNotifications, setRawNotifications] = useState([])
  const [systemNotifications, setSystemNotifications] = useState([])
  const [isSyncing, setIsSyncing] = useState(false)
  const [brandShelfAssignments, setBrandShelfAssignments] = useState(() => readStoredBrandShelfAssignments())
  const [markingNotificationIds, setMarkingNotificationIds] = useState([])

  const lowStockSectionRef = useRef(null)
  const inventoryBreakdownSectionRef = useRef(null)
  const shelfRowDetailsRef = useRef(null)

  // ── Backend sync ─────────────────────────────────────────────────────────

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

  // ── Persist shelf assignments ────────────────────────────────────────────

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

      // Preserve previously assigned shelves (now arrays)
      inventoryData.forEach((brandItem) => {
        const prev = previous?.[brandItem.brand]
        const prevShelves = Array.isArray(prev) ? prev : (Number.isInteger(Number(prev)) && Number(prev) >= 1 ? [Number(prev)] : [])
        const validShelves = prevShelves.filter(
          (s) => Number.isInteger(s) && s >= 1 && s <= TOTAL_SHELVES && !usedShelves.has(s),
        )
        if (validShelves.length > 0) {
          nextAssignments[brandItem.brand] = validShelves
          validShelves.forEach((s) => usedShelves.add(s))
        }
      })

      const freeShelves = []
      for (let shelf = 1; shelf <= TOTAL_SHELVES; shelf += 1) {
        if (!usedShelves.has(shelf)) {
          freeShelves.push(shelf)
        }
      }

      // Brands without any shelf yet — assign one from the free pool
      inventoryData.forEach((brandItem) => {
        if (nextAssignments[brandItem.brand] && nextAssignments[brandItem.brand].length > 0) {
          return
        }
        if (freeShelves.length === 0) {
          return
        }
        const randomIndex = Math.floor(Math.random() * freeShelves.length)
        const [pickedShelf] = freeShelves.splice(randomIndex, 1)
        nextAssignments[brandItem.brand] = [pickedShelf]
        usedShelves.add(pickedShelf)
      })

      const previousText = JSON.stringify(previous ?? {})
      const nextText = JSON.stringify(nextAssignments)
      if (previousText === nextText) {
        return previous
      }
      return nextAssignments
    })
  }, [inventoryData])

  // ── Lookup helpers ───────────────────────────────────────────────────────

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

  const brandNames = useMemo(() => inventoryData.map((brandItem) => brandItem.brand), [inventoryData])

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

  const categoryOptions = useMemo(
    () => [...new Set([...defaultCategoryOptions, ...inventoryData.flatMap((brandItem) => brandItem.models.map((model) => model.category))])],
    [inventoryData],
  )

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

  // ── Low stock ────────────────────────────────────────────────────────────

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

  // ── Bin analytics ────────────────────────────────────────────────────────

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
        })),
      })
    }

    const addressesBySeries = new Map()
    const occupancyByBrand = new Map()
    // Track which shelves each brand actually uses (may grow beyond initial assignment)
    const brandShelvesUsed = {}

    // Build a global free-shelves pool (shelves not claimed by any brand)
    const claimedShelves = new Set()
    Object.values(brandShelfAssignments).forEach((shelfArray) => {
      const arr = Array.isArray(shelfArray) ? shelfArray : [Number(shelfArray)]
      arr.forEach((s) => { if (Number.isInteger(s) && s >= 1 && s <= TOTAL_SHELVES) claimedShelves.add(s) })
    })
    const globalFreeShelves = []
    for (let s = 1; s <= TOTAL_SHELVES; s += 1) {
      if (!claimedShelves.has(s)) globalFreeShelves.push(s)
    }

    inventoryData.forEach((brandItem) => {
      const assignedArr = Array.isArray(brandShelfAssignments[brandItem.brand])
        ? [...brandShelfAssignments[brandItem.brand]]
        : []

      occupancyByBrand.set(
        brandItem.brand,
        brandItem.models.reduce((sum, model) => sum + Number(model.stock ?? 0), 0),
      )

      // Collect all shelves this brand can use (initially assigned ones)
      const brandShelves = assignedArr
        .filter((s) => Number.isInteger(s) && s >= 1 && s <= TOTAL_SHELVES)
        .map((s) => shelves[s - 1])

      // Running cursor: which shelf in the brand's list, and which row within it
      let currentShelfIdx = 0
      let nextRowIndex = brandShelves.length > 0 ? 0 : ROWS_PER_SHELF // if no shelf, skip

      // Helper to get the current shelf ref, or allocate a new one from the free pool
      const getCurrentShelf = () => {
        if (currentShelfIdx < brandShelves.length) {
          return brandShelves[currentShelfIdx]
        }
        // Need a new shelf from the global free pool
        if (globalFreeShelves.length === 0) return null
        const newShelfNum = globalFreeShelves.shift()
        const newShelfRef = shelves[newShelfNum - 1]
        brandShelves.push(newShelfRef)
        // Track the expansion so we can persist it
        if (!assignedArr.includes(newShelfNum)) assignedArr.push(newShelfNum)
        claimedShelves.add(newShelfNum)
        return newShelfRef
      }

      // Find the next EMPTY row — skip rows already occupied by other series
      const advanceToNextFreeRow = () => {
        while (true) {
          const shelfRef = getCurrentShelf()
          if (!shelfRef) return null // warehouse full
          if (nextRowIndex >= ROWS_PER_SHELF) {
            // Current shelf exhausted — move to next shelf
            currentShelfIdx += 1
            nextRowIndex = 0
            continue
          }
          // Skip rows that are already occupied
          if (shelfRef.rows[nextRowIndex].seriesName) {
            nextRowIndex += 1
            continue
          }
          return shelfRef
        }
      }

      brandItem.models.forEach((model) => {
        let remaining = Math.max(Number(model.stock ?? 0), 0)
        const seriesAddresses = []

        while (remaining > 0) {
          const shelfRef = advanceToNextFreeRow()
          if (!shelfRef) break // no more shelves available in the warehouse

          shelfRef.brandName = brandItem.brand
          const rowRef = shelfRef.rows[nextRowIndex]
          const allocatedUnits = Math.min(remaining, ROW_CAPACITY)

          rowRef.used = allocatedUnits
          rowRef.category = model.category
          rowRef.seriesName = model.name
          rowRef.brandName = brandItem.brand

          const address = `S${String(shelfRef.shelf).padStart(2, '0')}R${String(nextRowIndex + 1).padStart(2, '0')}`
          seriesAddresses.push({ address, units: allocatedUnits })

          remaining -= allocatedUnits
          nextRowIndex += 1
        }

        addressesBySeries.set(`${brandItem.brand}::${model.name}`, seriesAddresses)
      })

      brandShelvesUsed[brandItem.brand] = assignedArr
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
        })),
      })),
      addressesBySeries,
      occupancyByBrand,
      brandShelvesUsed,
    }
  }, [inventoryData, brandShelfAssignments])

  // Persist any shelf expansions that binAnalytics computed (e.g. brand spilled to new shelf)
  useEffect(() => {
    if (!binAnalytics.brandShelvesUsed) return
    const expanded = binAnalytics.brandShelvesUsed
    setBrandShelfAssignments((prev) => {
      let changed = false
      const next = { ...prev }
      for (const [brand, shelfArr] of Object.entries(expanded)) {
        const prevArr = Array.isArray(prev[brand]) ? prev[brand] : []
        if (JSON.stringify(prevArr) !== JSON.stringify(shelfArr)) {
          next[brand] = shelfArr
          changed = true
        }
      }
      return changed ? next : prev
    })
  }, [binAnalytics.brandShelvesUsed])

  // ── Transaction subsets & weekly charts ──────────────────────────────────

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
        key: toLocalDateKey(date),
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        units: 0,
      })
    }

    const indexByDate = dayBuckets.reduce((accumulator, bucket, index) => {
      accumulator.set(bucket.key, index)
      return accumulator
    }, new Map())

    moveOutTransactions.forEach((entry) => {
      const dateKey = toLocalDateKey(entry.timestamp)
      if (!dateKey) {
        return
      }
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
        key: toLocalDateKey(date),
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        units: 0,
      })
    }

    const indexByDate = dayBuckets.reduce((accumulator, bucket, index) => {
      accumulator.set(bucket.key, index)
      return accumulator
    }, new Map())

    moveInTransactions.forEach((entry) => {
      const dateKey = toLocalDateKey(entry.timestamp)
      if (!dateKey) {
        return
      }
      const targetIndex = indexByDate.get(dateKey)
      if (targetIndex !== undefined) {
        dayBuckets[targetIndex].units += Number(entry.quantity ?? 0)
      }
    })

    return dayBuckets.map(({ day, units }) => ({ day, units }))
  }, [moveInTransactions])

  // ── Bin series rows ──────────────────────────────────────────────────────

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

  // ── Notifications ────────────────────────────────────────────────────────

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

  const handleMarkNotificationRead = async (notificationId) => {
    if (!canManageInventory) {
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
    if (!canManageInventory) {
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

  // ── KPI / dashboard counts ───────────────────────────────────────────────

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

  return {
    // state
    inventoryData,
    transactions,
    isSyncing,
    brandShelfAssignments,
    markingNotificationIds,

    // refs
    lowStockSectionRef,
    inventoryBreakdownSectionRef,
    shelfRowDetailsRef,

    // lookups
    productIdByBrandSeries,
    brandIdByName,
    brandNames,
    brandSummaryCards,
    categoryOptions,
    getSeriesForBrand,
    getCategoriesForBrand,
    getCategoryForSeries,
    getSeriesDetails,

    // derived data
    lowStockRows,
    binAnalytics,
    weeklyInventory,
    weeklyMovedInInventory,
    binSeriesRows,
    dashboardCards,

    // notifications
    combinedNotifications,
    unreadNotificationCount,
    handleMarkNotificationRead,
    handleMarkAllNotificationsRead,

    // sync
    syncFromBackend,
  }
}
