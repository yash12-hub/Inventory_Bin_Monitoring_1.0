// ---------------------------------------------------------------------------
// useUIState — all UI toggles, filters, navigation, brand-selection derived
//   data, and view-specific state (low-stock filters, inventory filters, bins).
//
//   Dependency: receives inventoryData / brandSummaryCards / lowStockRows /
//   binAnalytics + three refs from useInventoryData (no circular dep).
// ---------------------------------------------------------------------------
import { useEffect, useMemo, useState } from 'react'
import {
  ROWS_PER_SHELF,
} from '../utils/constants'
import { getBrandColor, getBrandShades } from '../utils/brandColors'

export default function useUIState({
  inventoryData,
  brandSummaryCards,
  lowStockRows,
  binAnalytics,
  lowStockSectionRef,
  inventoryBreakdownSectionRef,
  shelfRowDetailsRef,
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)
  const [activeView, setActiveView] = useState('dashboard')
  const [selectedBrand, setSelectedBrand] = useState('all')

  // low-stock filters
  const [showLowStockFilters, setShowLowStockFilters] = useState(false)
  const [lowStockFilterBrand, setLowStockFilterBrand] = useState('all')
  const [lowStockFilterCategory, setLowStockFilterCategory] = useState('all')
  const [lowStockSearchTerm, setLowStockSearchTerm] = useState('')
  const [lowStockSortBy, setLowStockSortBy] = useState('severity')

  // inventory filters
  const [showInventoryFilters, setShowInventoryFilters] = useState(false)
  const [inventoryFilterBrand, setInventoryFilterBrand] = useState('all')
  const [inventoryFilterCategory, setInventoryFilterCategory] = useState('all')
  const [inventoryFilterStatus, setInventoryFilterStatus] = useState('all')
  const [inventorySearchTerm, setInventorySearchTerm] = useState('')
  const [inventorySortBy, setInventorySortBy] = useState('share-desc')

  // bins
  const [selectedShelfNumber, setSelectedShelfNumber] = useState(null)
  const [binSearchTerm, setBinSearchTerm] = useState('')

  // ── Navigation ───────────────────────────────────────────────────────────

  const navigateToView = (viewKey) => {
    setActiveView(viewKey)
    setIsNotificationOpen(false)
  }

  const openNotifications = () => {
    setIsNotificationOpen((previous) => !previous)
  }

  // ── Selected brand derived data ──────────────────────────────────────────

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
      return selectedBrandPieData.map((entry) => getBrandColor(entry.name))
    }
    const shades = getBrandShades(selectedBrandData.brand, selectedBrandPieData.length)
    return shades
  }, [selectedBrand, selectedBrandData.brand, selectedBrandPieData])

  const selectedBrandCategoryCount = selectedBrandCategoryData.length
  const selectedBrandSeriesCount = selectedBrandData.models.length

  // ── Inventory breakdown rows ─────────────────────────────────────────────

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

  // ── Low-stock filtered rows ──────────────────────────────────────────────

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

  // ── Bins UI ──────────────────────────────────────────────────────────────
  // No auto-selection — row details only appear when the user clicks a shelf tile.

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
    // Ensure we're on the bins view when jumping
    setActiveView('bins')
    setTimeout(() => {
      shelfRowDetailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
  }

  // ── Dashboard card click ─────────────────────────────────────────────────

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

  return {
    // layout
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    isNotificationOpen,
    activeView,

    // brand selection
    selectedBrand,
    setSelectedBrand,
    selectedBrandData,
    selectedBrandTotalStock,
    selectedBrandCategoryData,
    selectedBrandPieData,
    selectedBrandPieColors,
    selectedBrandCategoryCount,
    selectedBrandSeriesCount,

    // navigation
    navigateToView,
    openNotifications,
    handleDashboardCardClick,

    // low-stock filters
    showLowStockFilters,
    setShowLowStockFilters,
    lowStockFilterBrand,
    setLowStockFilterBrand,
    lowStockFilterCategory,
    setLowStockFilterCategory,
    lowStockSearchTerm,
    setLowStockSearchTerm,
    lowStockSortBy,
    setLowStockSortBy,
    filteredLowStockRows,
    clearLowStockFilters,
    hasLowStockFiltersActive,

    // inventory filters
    showInventoryFilters,
    setShowInventoryFilters,
    inventoryFilterBrand,
    setInventoryFilterBrand,
    inventoryFilterCategory,
    setInventoryFilterCategory,
    inventoryFilterStatus,
    setInventoryFilterStatus,
    inventorySearchTerm,
    setInventorySearchTerm,
    inventorySortBy,
    setInventorySortBy,
    filteredInventoryBreakdownRows,
    clearInventoryFilters,
    hasInventoryFiltersActive,

    // bins
    selectedShelfNumber,
    selectedShelfDetails,
    selectedShelfStats,
    binSearchTerm,
    setBinSearchTerm,
    matchingShelfNumbers,
    jumpToShelf,
  }
}
