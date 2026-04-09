// ---------------------------------------------------------------------------
// useInventoryActions — all CRUD handlers (add stock, new series, new brand,
//   sell/move-out, delete series, delete brand, edit auto-order).
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react'
import {
  addStock,
  createBrand,
  createProduct,
  deleteProduct,
  deleteBrand as deleteBrandApi,
  moveOutStock,
  updateProduct,
} from '../api/inventoryApi'

export default function useInventoryActions({
  inventoryData,
  productIdByBrandSeries,
  brandIdByName,
  canManageInventory,
  showActionState,
  resetActionState,
  syncFromBackend,
  getSeriesDetails,
  getCategoriesForBrand,
  selectedBrand,
  setSelectedBrand,
  binAnalytics,
}) {
  const [addMode, setAddMode] = useState('item')
  const [addItemType, setAddItemType] = useState('existing-series')
  const [addForm, setAddForm] = useState({ brand: '', series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
  const [newBrandForm, setNewBrandForm] = useState({ brand: '', series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })

  // ── Shelf capacity warning state ─────────────────────────────────────────
  // When a user tries to add more stock than fits on the brand's shelf, we
  // pause and show a warning with the user's options.
  const [shelfCapacityWarning, setShelfCapacityWarning] = useState(null)

  // Track the last series that was added/modified so the UI can show
  // a clickable address link once binAnalytics re-computes.
  const [lastAddedInfo, setLastAddedInfo] = useState(null)

  const [sellMode, setSellMode] = useState('sell-stock')
  const [deleteTarget, setDeleteTarget] = useState('series')
  const [sellForm, setSellForm] = useState({ brand: '', series: '', quantity: '' })
  const [deleteSeriesForm, setDeleteSeriesForm] = useState({ brand: '', series: '', confirmText: '' })
  const [deleteBrandForm, setDeleteBrandForm] = useState({ brand: '', confirmText: '' })

  const [editDrafts, setEditDrafts] = useState({})

  // ── Write-access guard ───────────────────────────────────────────────────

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

  // ── Shelf capacity helpers ───────────────────────────────────────────────

  const getShelfFreeUnitsForBrand = (brandName) => {
    // Sum free units across ALL shelves assigned to this brand
    const brandShelves = binAnalytics?.shelfSummaries?.filter((s) => s.topBrand === brandName) ?? []
    if (brandShelves.length === 0) return null // brand has no shelf yet
    return brandShelves.reduce((sum, s) => sum + s.freeUnits, 0)
  }

  const getWarehouseFreeRows = () => {
    return binAnalytics?.shelfSummaries?.filter((s) => !s.topBrand).length ?? 0
  }

  /**
   * Check whether the requested quantity fits on the brand's current shelves.
   * If not, shows a warning. The user can choose to proceed (auto-allocate
   * a new shelf) or cancel.
   */
  const checkShelfCapacity = (brandName, quantity, pendingAction) => {
    const freeUnits = getShelfFreeUnitsForBrand(brandName)
    // Brand has no shelf yet, or quantity fits → proceed normally
    if (freeUnits === null || quantity <= freeUnits) {
      return true
    }
    // Check if warehouse has free shelves to expand into
    const freeShelfCount = getWarehouseFreeRows()
    setShelfCapacityWarning({
      brandName,
      requested: quantity,
      available: freeUnits,
      canExpand: freeShelfCount > 0,
      pendingAction,
    })
    return false
  }

  const handleCapacityCancel = () => {
    setShelfCapacityWarning(null)
  }

  /** User chose "Proceed" — add the full quantity; the allocation engine will auto-expand to a new shelf */
  const handleCapacityConfirmProceed = () => {
    const action = shelfCapacityWarning?.pendingAction
    setShelfCapacityWarning(null)
    if (action) {
      action('proceed')
    }
  }

  /** User chose "Fit what you can" — clamp quantity to available space on current shelves */
  const handleCapacityConfirmFit = () => {
    const action = shelfCapacityWarning?.pendingAction
    setShelfCapacityWarning(null)
    if (action) {
      action('fit')
    }
  }

  /** Build a human-readable address summary for a brand::series after sync */
  const getAddressSummary = (brandName, seriesName) => {
    const addresses = binAnalytics?.addressesBySeries?.get(`${brandName}::${seriesName}`) ?? []
    if (addresses.length === 0) return ''
    if (addresses.length <= 3) {
      return ` → ${addresses.map((a) => a.address).join(', ')}`
    }
    return ` → ${addresses[0].address}–${addresses[addresses.length - 1].address} (${addresses.length} rows)`
  }

  // ── Selected series info memos ───────────────────────────────────────────

  const selectedAddSeriesInfo = useMemo(
    () => (addItemType === 'existing-series' ? getSeriesDetails(addForm.brand, addForm.series) : null),
    [addItemType, addForm.brand, addForm.series, inventoryData],
  )

  const selectedSellSeriesInfo = useMemo(
    () => getSeriesDetails(sellForm.brand, sellForm.series),
    [sellForm.brand, sellForm.series, inventoryData],
  )

  // ── Add existing series stock ────────────────────────────────────────────

  const executeAddExistingStock = async (finalQuantity) => {
    const productId = productIdByBrandSeries.get(`${addForm.brand}::${addForm.series}`)
    try {
      await addStock({ productId, quantity: finalQuantity, note: 'Added stock to existing series' })
      await syncFromBackend()
      const selectedSeries = getSeriesDetails(addForm.brand, addForm.series)
      const selectedCategory = selectedSeries?.category ?? (addForm.category || getCategoriesForBrand(addForm.brand)[0] || '-')
      setLastAddedInfo({ brand: addForm.brand, series: addForm.series })
      showActionState(`${finalQuantity.toLocaleString()} units added to ${addForm.brand} • ${addForm.series} (${selectedCategory}).`)
      setAddForm((previous) => ({ ...previous, quantity: '' }))
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to add stock.', true)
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

    const fits = checkShelfCapacity(addForm.brand, quantity, (decision) => {
      if (decision === 'fit') {
        const available = getShelfFreeUnitsForBrand(addForm.brand)
        if (available > 0) {
          executeAddExistingStock(available)
        } else {
          showActionState('No free space remaining on this shelf.', true)
        }
      } else {
        executeAddExistingStock(quantity)
      }
    })
    if (!fits) {
      return
    }
    await executeAddExistingStock(quantity)
  }

  // ── Add new series to brand ──────────────────────────────────────────────

  const executeAddNewSeries = async (finalQuantity) => {
    const seriesName = normalized(addForm.series)
    const categoryName = resolveCategoryValue(addForm.category, addForm.customCategory)
    const minQty = Number(addForm.minQty)
    const targetBrandId = brandIdByName.get(addForm.brand)
    try {
      await createProduct({
        brandId: targetBrandId,
        name: seriesName,
        category: categoryName,
        stock: finalQuantity,
        minQty,
        price: 1,
        autoOrderEnabled: false,
        autoOrderQty: 0,
      })
      await syncFromBackend()
      setLastAddedInfo({ brand: addForm.brand, series: seriesName })
      showActionState(`New series ${seriesName} created in ${addForm.brand} (${categoryName}) with ${finalQuantity.toLocaleString()} units.`)
      setAddForm({ brand: addForm.brand, series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to create new series.', true)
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

    const fits = checkShelfCapacity(addForm.brand, quantity, (decision) => {
      if (decision === 'fit') {
        const available = getShelfFreeUnitsForBrand(addForm.brand)
        if (available > 0) {
          executeAddNewSeries(available)
        } else {
          showActionState('No free space remaining on this shelf.', true)
        }
      } else {
        executeAddNewSeries(quantity)
      }
    })
    if (!fits) {
      return
    }
    await executeAddNewSeries(quantity)
  }

  // ── Create brand ─────────────────────────────────────────────────────────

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

    // New brands get a fresh shelf — check that a shelf is available
    const usedShelfCount = binAnalytics?.shelfSummaries?.filter((s) => s.topBrand).length ?? 0
    const totalShelves = binAnalytics?.shelfSummaries?.length ?? 50
    if (usedShelfCount >= totalShelves) {
      showActionState('All warehouse shelves are occupied. Cannot create a new brand.', true)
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
      setLastAddedInfo({ brand: brandName, series: seriesName })
      showActionState(`Brand ${brandName} created with ${seriesName} (${categoryName}).`)
      setNewBrandForm({ brand: '', series: '', category: '', customCategory: '', quantity: '', minQty: '', price: '1' })
    } catch (error) {
      showActionState(error?.response?.data?.message ?? 'Failed to create brand.', true)
    }
  }

  // ── Sell / Move-out ──────────────────────────────────────────────────────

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

  // ── Delete series ────────────────────────────────────────────────────────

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

  // ── Delete brand ─────────────────────────────────────────────────────────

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
      await deleteBrandApi(brandId)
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

  // ── Edit auto-order drafts ───────────────────────────────────────────────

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

  return {
    // add-items state
    addMode,
    setAddMode,
    addItemType,
    setAddItemType,
    addForm,
    setAddForm,
    newBrandForm,
    setNewBrandForm,
    selectedAddSeriesInfo,

    // sell-items state
    sellMode,
    setSellMode,
    deleteTarget,
    setDeleteTarget,
    sellForm,
    setSellForm,
    deleteSeriesForm,
    setDeleteSeriesForm,
    deleteBrandForm,
    setDeleteBrandForm,
    selectedSellSeriesInfo,

    // shelf capacity warning
    shelfCapacityWarning,
    handleCapacityConfirmFit,
    handleCapacityConfirmProceed,
    handleCapacityCancel,
    lastAddedInfo,
    setLastAddedInfo,

    // handlers
    handleAddExistingSeriesStock,
    handleAddNewSeriesToBrand,
    handleCreateBrand,
    handleSellStock,
    handleDeleteSeries,
    handleDeleteBrand,

    // edit auto-order
    getEditDraft,
    updateEditDraft,
    resetEditDraft,
    saveEditDraft,
  }
}
