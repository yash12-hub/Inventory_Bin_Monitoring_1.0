// ---------------------------------------------------------------------------
// Pure data-transform helpers — convert backend DTOs into frontend shapes.
// ---------------------------------------------------------------------------

export const withAutoOrderDefaults = (inventory) =>
  inventory.map((brandItem) => ({
    ...brandItem,
    models: brandItem.models.map((model) => ({
      ...model,
      autoOrderEnabled: model.autoOrderEnabled ?? false,
      autoOrderQty: model.autoOrderQty ?? 0,
    })),
  }))

export const toInventoryData = (products) => {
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

export const toTransactionType = (type) => {
  if (type === 'ADD_STOCK') return 'add-stock'
  if (type === 'NEW_SERIES') return 'new-series'
  if (type === 'NEW_BRAND') return 'new-brand'
  if (type === 'SELL') return 'move-out'
  if (type === 'DELETE_SERIES') return 'delete-series'
  if (type === 'DELETE_BRAND') return 'delete-brand'
  if (type === 'AUTO_ORDER') return 'auto-order'
  return 'system'
}

export const toNotificationType = (type) => {
  if (type === 'LOW_STOCK') return 'low-stock'
  if (type === 'OUT_OF_STOCK') return 'out-of-stock'
  if (type === 'AUTO_ORDER') return 'auto-order'
  return 'system'
}

export const toLocalDateKey = (dateInput) => {
  const date = new Date(dateInput)
  if (Number.isNaN(date.getTime())) {
    return null
  }
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
