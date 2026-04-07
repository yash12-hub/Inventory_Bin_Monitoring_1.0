import { useMemo, useState } from 'react'

const initialItems = [
  { id: 1, name: 'iPhone 15', brand: 'Apple', series: 'iPhone', category: 'Apple', quantity: 42, minQty: 20 },
  { id: 2, name: 'iPhone 15 Pro', brand: 'Apple', series: 'iPhone', category: 'Apple', quantity: 18, minQty: 20 },
  { id: 3, name: 'iPhone 16', brand: 'Apple', series: 'iPhone', category: 'Apple', quantity: 30, minQty: 18 },
  { id: 4, name: 'iPhone 16 Pro', brand: 'Apple', series: 'iPhone', category: 'Apple', quantity: 14, minQty: 18 },
  { id: 5, name: 'iPhone 17', brand: 'Apple', series: 'iPhone', category: 'Apple', quantity: 10, minQty: 16 },
  { id: 6, name: 'Samsung Galaxy S23', brand: 'Samsung', series: 'Galaxy S', category: 'Samsung', quantity: 34, minQty: 15 },
  { id: 7, name: 'Samsung Galaxy S24', brand: 'Samsung', series: 'Galaxy S', category: 'Samsung', quantity: 25, minQty: 16 },
  { id: 8, name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung', series: 'Galaxy S', category: 'Samsung', quantity: 9, minQty: 15 },
  { id: 9, name: 'Samsung Galaxy Z Flip 5', brand: 'Samsung', series: 'Galaxy Z', category: 'Samsung', quantity: 8, minQty: 10 },
  { id: 10, name: 'Samsung Galaxy A55 5G', brand: 'Samsung', series: 'Galaxy A', category: 'Samsung', quantity: 22, minQty: 12 },
  { id: 11, name: 'Redmi Note 13', brand: 'Redmi', series: 'Note', category: 'Redmi', quantity: 28, minQty: 12 },
  { id: 12, name: 'Redmi Note 13 Pro', brand: 'Redmi', series: 'Note', category: 'Redmi', quantity: 17, minQty: 12 },
  { id: 13, name: 'Redmi Note 13 Pro Plus', brand: 'Redmi', series: 'Note', category: 'Redmi', quantity: 11, minQty: 12 },
  { id: 14, name: 'Redmi 13C', brand: 'Redmi', series: 'Number', category: 'Redmi', quantity: 31, minQty: 15 },
  { id: 15, name: 'Redmi K70', brand: 'Redmi', series: 'K', category: 'Redmi', quantity: 6, minQty: 10 },
  { id: 16, name: 'Vivo V29', brand: 'Vivo', series: 'V', category: 'Vivo', quantity: 23, minQty: 10 },
  { id: 17, name: 'Vivo V30 Pro', brand: 'Vivo', series: 'V', category: 'Vivo', quantity: 12, minQty: 10 },
  { id: 18, name: 'Vivo X100', brand: 'Vivo', series: 'X', category: 'Vivo', quantity: 7, minQty: 9 },
  { id: 19, name: 'Vivo X100 Pro', brand: 'Vivo', series: 'X', category: 'Vivo', quantity: 4, minQty: 9 },
  { id: 20, name: 'Vivo Y200', brand: 'Vivo', series: 'Y', category: 'Vivo', quantity: 20, minQty: 10 },
  { id: 21, name: 'OPPO Reno 11', brand: 'OPPO', series: 'Reno', category: 'OPPO', quantity: 19, minQty: 10 },
  { id: 22, name: 'OPPO Reno 11 Pro', brand: 'OPPO', series: 'Reno', category: 'OPPO', quantity: 14, minQty: 10 },
  { id: 23, name: 'OPPO Find X7', brand: 'OPPO', series: 'Find', category: 'OPPO', quantity: 5, minQty: 8 },
  { id: 24, name: 'OPPO A79 5G', brand: 'OPPO', series: 'A', category: 'OPPO', quantity: 26, minQty: 12 },
  { id: 25, name: 'OPPO K11', brand: 'OPPO', series: 'K', category: 'OPPO', quantity: 9, minQty: 10 },
]

const emptyForm = {
  name: '',
  brand: '',
  series: '',
  category: '',
  quantity: 0,
  minQty: 0,
}

const fakeApi = () => new Promise((resolve) => setTimeout(resolve, 250))

function App() {
  const [items, setItems] = useState(initialItems)
  const [reorders, setReorders] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [formState, setFormState] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const [loadingId, setLoadingId] = useState(null)
  const [reorderItem, setReorderItem] = useState(null)

  const categories = useMemo(
    () => ['All', ...new Set(items.map((item) => item.category))],
    [items],
  )

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') {
      return items
    }
    return items.filter((item) => item.category === selectedCategory)
  }, [items, selectedCategory])

  const lowStockItems = useMemo(
    () => items.filter((item) => item.quantity < item.minQty),
    [items],
  )

  const totalStock = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const resetForm = () => {
    setFormState(emptyForm)
    setEditId(null)
    setError('')
  }

  const validateForm = () => {
    if (!formState.name.trim() || !formState.brand.trim() || !formState.series.trim() || !formState.category.trim()) {
      return 'Name, brand, series, and category are required.'
    }
    if (formState.quantity < 0 || formState.minQty < 0) {
      return 'Quantity and minimum quantity must be 0 or greater.'
    }
    return ''
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    const normalizedItem = {
      ...formState,
      name: formState.name.trim(),
      brand: formState.brand.trim(),
      series: formState.series.trim(),
      category: formState.category.trim(),
      quantity: Number(formState.quantity),
      minQty: Number(formState.minQty),
    }

    if (editId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editId ? { ...item, ...normalizedItem } : item,
        ),
      )
    } else {
      const nextId = items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1
      setItems((prev) => [...prev, { id: nextId, ...normalizedItem }])
    }

    resetForm()
  }

  const handleEdit = (item) => {
    setFormState({
      name: item.name,
      brand: item.brand,
      series: item.series,
      category: item.category,
      quantity: item.quantity,
      minQty: item.minQty,
    })
    setEditId(item.id)
    setError('')
  }

  const handleDelete = async (id) => {
    const previous = items
    setLoadingId(id)
    setItems((prev) => prev.filter((item) => item.id !== id))
    try {
      await fakeApi()
    } catch {
      setItems(previous)
    } finally {
      setLoadingId(null)
    }
  }

  const openReorder = (item) => {
    setReorderItem(item)
  }

  const createReorder = () => {
    if (!reorderItem) {
      return
    }
    const suggestedQty = Math.max((reorderItem.minQty * 2) - reorderItem.quantity, 1)
    setReorders((prev) => [
      {
        id: prev.length + 1,
        itemId: reorderItem.id,
        itemName: reorderItem.name,
        quantity: suggestedQty,
        status: 'PENDING',
        createdAt: new Date().toLocaleString(),
      },
      ...prev,
    ])
    setReorderItem(null)
  }

  const handleNumberChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: Number(value) }))
  }

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-8">
      <header className="mb-6 rounded-xl bg-slate-900 p-5 text-white shadow">
        <h1 className="text-2xl font-bold md:text-3xl">Inventory Bin Monitoring</h1>
        <p className="mt-1 text-sm text-slate-200">Frontend-only demo with dummy data and full CRUD operations</p>
      </header>

      <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Total Items</p>
          <p className="text-2xl font-bold">{items.length}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Total Stock</p>
          <p className="text-2xl font-bold">{totalStock}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Low Stock</p>
          <p className="text-2xl font-bold text-rose-600">{lowStockItems.length}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Reorders</p>
          <p className="text-2xl font-bold text-amber-600">{reorders.length}</p>
        </div>
      </section>

      <section className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="rounded-lg bg-white p-5 shadow lg:col-span-1">
          <h2 className="mb-4 text-lg font-semibold">{editId ? 'Edit Item' : 'Add Item'}</h2>
          {error && <p className="mb-3 rounded bg-rose-50 p-2 text-sm text-rose-700">{error}</p>}

          <div className="space-y-3">
            <input
              className="w-full rounded border border-slate-300 p-2 text-sm"
              placeholder="Item name"
              value={formState.name}
              onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
            />
            <input
              className="w-full rounded border border-slate-300 p-2 text-sm"
              placeholder="Brand"
              value={formState.brand}
              onChange={(event) => setFormState((prev) => ({ ...prev, brand: event.target.value }))}
            />
            <input
              className="w-full rounded border border-slate-300 p-2 text-sm"
              placeholder="Series"
              value={formState.series}
              onChange={(event) => setFormState((prev) => ({ ...prev, series: event.target.value }))}
            />
            <input
              className="w-full rounded border border-slate-300 p-2 text-sm"
              placeholder="Category"
              value={formState.category}
              onChange={(event) => setFormState((prev) => ({ ...prev, category: event.target.value }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                className="w-full rounded border border-slate-300 p-2 text-sm"
                placeholder="Quantity"
                value={formState.quantity}
                min={0}
                onChange={(event) => handleNumberChange('quantity', event.target.value)}
              />
              <input
                type="number"
                className="w-full rounded border border-slate-300 p-2 text-sm"
                placeholder="Min Qty"
                value={formState.minQty}
                min={0}
                onChange={(event) => handleNumberChange('minQty', event.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button type="submit" className="rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700">
              {editId ? 'Update' : 'Add'}
            </button>
            <button type="button" onClick={resetForm} className="rounded border border-slate-300 px-3 py-2 text-sm">
              Clear
            </button>
          </div>
        </form>

        <div className="rounded-lg bg-white p-5 shadow lg:col-span-2">
          <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <h2 className="text-lg font-semibold">Stock Table</h2>
            <select
              className="rounded border border-slate-300 p-2 text-sm"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-3 py-2">Item</th>
                  <th className="px-3 py-2">Brand</th>
                  <th className="px-3 py-2">Series</th>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">Qty</th>
                  <th className="px-3 py-2">Min</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isLow = item.quantity < item.minQty
                  return (
                    <tr key={item.id} className={isLow ? 'bg-rose-50' : 'bg-white'}>
                      <td className="border-t px-3 py-2">{item.name}</td>
                      <td className="border-t px-3 py-2">{item.brand}</td>
                      <td className="border-t px-3 py-2">{item.series}</td>
                      <td className="border-t px-3 py-2">{item.category}</td>
                      <td className="border-t px-3 py-2">{item.quantity}</td>
                      <td className="border-t px-3 py-2">{item.minQty}</td>
                      <td className="border-t px-3 py-2">
                        <span className={isLow ? 'font-semibold text-rose-600' : 'text-emerald-600'}>
                          {isLow ? 'LOW' : 'OK'}
                        </span>
                      </td>
                      <td className="border-t px-3 py-2">
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => handleEdit(item)} className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-500">
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={loadingId === item.id}
                            className="rounded bg-rose-600 px-2 py-1 text-xs text-white hover:bg-rose-500 disabled:opacity-60"
                          >
                            {loadingId === item.id ? 'Deleting...' : 'Delete'}
                          </button>
                          {isLow && (
                            <button onClick={() => openReorder(item)} className="rounded bg-amber-600 px-2 py-1 text-xs text-white hover:bg-amber-500">
                              Reorder
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="rounded-lg bg-white p-5 shadow">
        <h2 className="mb-3 text-lg font-semibold">Recent Reorders</h2>
        {reorders.length === 0 ? (
          <p className="text-sm text-slate-500">No reorders created yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {reorders.map((reorder) => (
              <li key={reorder.id} className="rounded border border-slate-200 p-3">
                <span className="font-medium">{reorder.itemName}</span> | Qty: {reorder.quantity} | Status: {reorder.status} | {reorder.createdAt}
              </li>
            ))}
          </ul>
        )}
      </section>

      {reorderItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold">Create Reorder</h3>
            <p className="mt-2 text-sm text-slate-600">
              Item: <span className="font-medium">{reorderItem.name}</span>
            </p>
            <p className="text-sm text-slate-600">
              Suggested quantity: <span className="font-medium">{Math.max((reorderItem.minQty * 2) - reorderItem.quantity, 1)}</span>
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setReorderItem(null)} className="rounded border border-slate-300 px-3 py-2 text-sm">
                Cancel
              </button>
              <button onClick={createReorder} className="rounded bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-700">
                Confirm Reorder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
