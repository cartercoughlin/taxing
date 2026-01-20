import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import { TAX_CATEGORIES, getItemValue } from '../data/taxCategories'
import { supabase } from '../lib/supabase'
import type { ItemType, Condition, Category, Subcategory } from '../data/taxCategories'

type ExportFormat = 'csv' | 'txf' | 'pdf'

interface Item {
  id: string
  name: string
  category: string
  subcategory: string
  itemType: ItemType | null
  condition: Condition
  value: number
  quantity: number
  dateAdded: string
}

interface AnalyzedItem {
  name: string
  category: string
  subcategory: string
  condition: Condition
  estimatedValue: number
}

const conditions: { value: Condition; label: string }[] = [
  { value: 'excellent', label: 'Excellent' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'poor', label: 'Poor' },
]

export default function Dashboard() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const [showModal, setShowModal] = useState(false)
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)

  // Load items from Supabase on mount
  const loadItems = useCallback(async () => {
    if (!user?.id) return

    setLoading(true)
    console.log('Loading items for user:', user.id)

    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase load error:', error)
      alert(`Failed to load donations: ${error.message}`)
    } else if (data) {
      console.log('Loaded items:', data)
      setItems(data.map(row => ({
        id: row.id,
        name: row.name,
        category: row.category,
        subcategory: row.subcategory,
        itemType: null,
        condition: row.condition,
        value: row.value,
        quantity: row.quantity,
        dateAdded: row.date_added,
      })))
    }
    setLoading(false)
  }, [user?.id])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  // Photo capture state
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzedItems, setAnalyzedItems] = useState<AnalyzedItem[]>([])
  const [selectedAnalyzedItems, setSelectedAnalyzedItems] = useState<Set<number>>(new Set())
  const [editingAnalyzedIndex, setEditingAnalyzedIndex] = useState<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Edit existing item state
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)

  // Tax year state
  const [taxYear, setTaxYear] = useState(new Date().getFullYear())

  // Category picker state
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState<Subcategory | null>(null)
  const [selectedItemType, setSelectedItemType] = useState<ItemType | null>(null)
  const [selectedCondition, setSelectedCondition] = useState<Condition>('good')
  const [quantity, setQuantity] = useState(1)
  const [customValue, setCustomValue] = useState<string>('')
  const [useCustomValue, setUseCustomValue] = useState(false)

  const suggestedValue = useMemo(() => {
    if (!selectedItemType) return 0
    return getItemValue(selectedItemType, selectedCondition)
  }, [selectedItemType, selectedCondition])

  const totalValue = items.reduce((sum, item) => sum + (item.value * item.quantity), 0)

  const resetForm = () => {
    setSelectedCategory(null)
    setSelectedSubcategory(null)
    setSelectedItemType(null)
    setSelectedCondition('good')
    setQuantity(1)
    setCustomValue('')
    setUseCustomValue(false)
  }

  const handleAddItem = async () => {
    if (!selectedItemType || !selectedCategory || !selectedSubcategory || !user?.id) return

    const value = useCustomValue && customValue ? parseFloat(customValue) : suggestedValue
    const newItem = {
      id: Date.now().toString(),
      name: selectedItemType.name,
      category: selectedCategory.name,
      subcategory: selectedSubcategory.name,
      itemType: selectedItemType,
      condition: selectedCondition,
      value,
      quantity,
      dateAdded: new Date().toLocaleDateString(),
    }

    // Optimistically update UI
    setItems([newItem, ...items])
    resetForm()
    setShowModal(false)

    // Save to Supabase
    const { error } = await supabase.from('donations').insert({
      id: newItem.id,
      user_id: user.id,
      name: newItem.name,
      category: newItem.category,
      subcategory: newItem.subcategory,
      item_type_id: selectedItemType.id,
      condition: newItem.condition,
      value: newItem.value,
      quantity: newItem.quantity,
      date_added: newItem.dateAdded,
    })

    if (error) {
      console.error('Supabase insert error:', error)
      alert(`Failed to save: ${error.message}`)
    }
  }

  const handleDeleteItem = async (id: string) => {
    // Optimistically update UI
    setItems(items.filter((item) => item.id !== id))

    // Delete from Supabase
    await supabase.from('donations').delete().eq('id', id)
  }

  // Edit existing item
  const handleEditItem = (item: Item) => {
    setEditingItem({ ...item })
    setShowEditModal(true)
  }

  const handleSaveEdit = async () => {
    if (!editingItem || !user?.id) return

    // Optimistically update UI
    setItems(items.map(item =>
      item.id === editingItem.id ? editingItem : item
    ))
    setShowEditModal(false)

    // Update in Supabase
    const { error } = await supabase
      .from('donations')
      .update({
        name: editingItem.name,
        category: editingItem.category,
        subcategory: editingItem.subcategory,
        condition: editingItem.condition,
        value: editingItem.value,
        quantity: editingItem.quantity,
      })
      .eq('id', editingItem.id)

    if (error) {
      console.error('Supabase update error:', error)
      alert(`Failed to update: ${error.message}`)
    }

    setEditingItem(null)
  }

  // Edit analyzed item from photo
  const handleEditAnalyzedItem = (index: number) => {
    setEditingAnalyzedIndex(index)
  }

  const handleSaveAnalyzedEdit = (index: number, updates: Partial<AnalyzedItem>) => {
    setAnalyzedItems(prev => prev.map((item, i) =>
      i === index ? { ...item, ...updates } : item
    ))
    setEditingAnalyzedIndex(null)
  }

  const [showExportModal, setShowExportModal] = useState(false)

  const exportToCSV = () => {
    const headers = ['Item Name', 'Category', 'Subcategory', 'Condition', 'Unit Value', 'Quantity', 'Total Value', 'Date Added']
    const rows = items.map(item => [
      item.name,
      item.category,
      item.subcategory,
      item.condition,
      item.value.toFixed(2),
      item.quantity,
      (item.value * item.quantity).toFixed(2),
      item.dateAdded
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    // Add summary
    const summary = `\n\n"Summary"\n"Total Items",${items.reduce((sum, i) => sum + i.quantity, 0)}\n"Total Deductible Value","$${totalValue.toFixed(2)}"\n"Tax Year","${taxYear}"`

    downloadFile(csvContent + summary, `charitable-donations-${taxYear}.csv`, 'text/csv')
  }

  const exportToTXF = () => {
    // TXF (Tax Exchange Format) for TurboTax and other tax software
    // Form 8283 is used for noncash charitable contributions
    const lines = [
      'V042', // TXF version
      'ATax Write-Off Tracker', // Software name
      `D01/01/${taxYear}`, // Start date
      `D12/31/${taxYear}`, // End date
      '^', // End of header
    ]

    // Add charitable contribution entry (Schedule A, Line 12 - Gifts to charity other than cash)
    lines.push('TD') // Type: Detail
    lines.push('N321') // Reference number for charitable contributions (IRS Schedule A)
    lines.push('C1') // Copy 1
    lines.push(`L1`) // Line 1
    lines.push(`$${totalValue.toFixed(2)}`) // Amount
    lines.push('^') // End of record

    // Add itemized list as memo entries
    items.forEach(item => {
      lines.push('TD')
      lines.push('N321')
      lines.push('C1')
      lines.push(`L1`)
      lines.push(`$${(item.value * item.quantity).toFixed(2)}`)
      lines.push(`X${item.name} (${item.condition}) x${item.quantity}`)
      lines.push('^')
    })

    downloadFile(lines.join('\n'), `charitable-donations-${taxYear}.txf`, 'text/plain')
  }

  const exportToPDF = () => {
    // Generate printable HTML that opens in new window for printing/saving as PDF
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Charitable Donations Summary - Tax Year ${taxYear}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; }
    h1 { color: #1a365d; border-bottom: 2px solid #1a365d; padding-bottom: 10px; }
    h2 { color: #2c5282; margin-top: 30px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
    th { background: #f7fafc; font-weight: 600; }
    .total-row { font-weight: bold; background: #edf2f7; }
    .summary-box { background: #1a365d; color: white; padding: 20px; border-radius: 8px; margin: 30px 0; }
    .summary-box h3 { margin: 0 0 15px 0; }
    .summary-item { display: flex; justify-content: space-between; margin: 8px 0; }
    .footer { margin-top: 40px; font-size: 12px; color: #718096; border-top: 1px solid #e2e8f0; padding-top: 20px; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <h1>Charitable Donations Summary</h1>
  <p><strong>Tax Year:</strong> ${taxYear}</p>
  <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>

  <div class="summary-box">
    <h3>Deduction Summary</h3>
    <div class="summary-item"><span>Total Items Donated:</span><span>${items.reduce((sum, i) => sum + i.quantity, 0)}</span></div>
    <div class="summary-item"><span>Total Deductible Value:</span><span>$${totalValue.toFixed(2)}</span></div>
  </div>

  <h2>Itemized Donations</h2>
  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th>Category</th>
        <th>Condition</th>
        <th>Qty</th>
        <th>Unit Value</th>
        <th>Total</th>
        <th>Date</th>
      </tr>
    </thead>
    <tbody>
      ${items.map(item => `
        <tr>
          <td>${item.name}</td>
          <td>${item.category}</td>
          <td>${item.condition.charAt(0).toUpperCase() + item.condition.slice(1)}</td>
          <td>${item.quantity}</td>
          <td>$${item.value.toFixed(2)}</td>
          <td>$${(item.value * item.quantity).toFixed(2)}</td>
          <td>${item.dateAdded}</td>
        </tr>
      `).join('')}
      <tr class="total-row">
        <td colspan="5">Total Deductible Value</td>
        <td colspan="2">$${totalValue.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <p><strong>IRS Guidelines:</strong> Values are based on fair market value estimates per IRS Publication 561.
    For donations exceeding $500, Form 8283 is required. For donations exceeding $5,000, a qualified appraisal may be required.</p>
    <p>Keep this document with your tax records. Retain donation receipts from charitable organizations.</p>
  </div>
</body>
</html>`

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(html)
      printWindow.document.close()
    }
  }

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleExport = (format: ExportFormat) => {
    switch (format) {
      case 'csv':
        exportToCSV()
        break
      case 'txf':
        exportToTXF()
        break
      case 'pdf':
        exportToPDF()
        break
    }
    setShowExportModal(false)
  }

  // Photo handling functions
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setPhotoPreview(result)
      setAnalyzedItems([])
      setSelectedAnalyzedItems(new Set())
    }
    reader.readAsDataURL(file)
  }

  const handleAnalyzePhoto = async () => {
    if (!photoPreview) return

    setAnalyzing(true)
    try {
      const response = await fetch('/api/analyze-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: photoPreview }),
      })

      if (!response.ok) throw new Error('Failed to analyze photo')

      const data = await response.json()
      setAnalyzedItems(data.items || [])
      // Select all items by default
      setSelectedAnalyzedItems(new Set(data.items.map((_: AnalyzedItem, i: number) => i)))
    } catch (error) {
      console.error('Error analyzing photo:', error)
      alert('Failed to analyze photo. Please make sure the OpenAI API is configured.')
    } finally {
      setAnalyzing(false)
    }
  }

  const toggleAnalyzedItem = (index: number) => {
    setSelectedAnalyzedItems(prev => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
  }

  const handleAddAnalyzedItems = async () => {
    if (!user?.id) return

    const newItems: Item[] = []
    selectedAnalyzedItems.forEach(index => {
      const analyzed = analyzedItems[index]
      if (analyzed) {
        newItems.push({
          id: `${Date.now()}-${index}`,
          name: analyzed.name,
          category: analyzed.category,
          subcategory: analyzed.subcategory,
          itemType: null,
          condition: analyzed.condition,
          value: analyzed.estimatedValue,
          quantity: 1,
          dateAdded: new Date().toLocaleDateString(),
        })
      }
    })

    // Optimistically update UI
    setItems([...newItems, ...items])
    resetPhotoModal()

    // Save all items to Supabase
    const dbItems = newItems.map(item => ({
      id: item.id,
      user_id: user.id,
      name: item.name,
      category: item.category,
      subcategory: item.subcategory,
      item_type_id: null,
      condition: item.condition,
      value: item.value,
      quantity: item.quantity,
      date_added: item.dateAdded,
    }))

    await supabase.from('donations').insert(dbItems)
  }

  const resetPhotoModal = () => {
    setShowPhotoModal(false)
    setPhotoPreview(null)
    setAnalyzedItems([])
    setSelectedAnalyzedItems(new Set())
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category)
    setSelectedSubcategory(null)
    setSelectedItemType(null)
  }

  const handleSubcategorySelect = (subcategory: Subcategory) => {
    setSelectedSubcategory(subcategory)
    setSelectedItemType(null)
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Tax Write-Off Tracker</h1>
        <div className="user-menu">
          <span>Welcome, {user?.firstName}</span>
          <button onClick={logout} className="btn-secondary">
            Sign Out
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Items</h3>
            <p className="stat-value">{items.reduce((sum, i) => sum + i.quantity, 0)}</p>
          </div>
          <div className="stat-card">
            <h3>Total Value</h3>
            <p className="stat-value">${totalValue.toFixed(2)}</p>
          </div>
          <div className="stat-card">
            <h3>Tax Year</h3>
            <select
              className="tax-year-select"
              value={taxYear}
              onChange={(e) => setTaxYear(parseInt(e.target.value))}
            >
              {[2023, 2024, 2025, 2026].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <h2>Donated Items</h2>
            <div className="header-actions">
              <button className="btn-secondary" onClick={() => setShowPhotoModal(true)}>
                Scan Photo
              </button>
              <button className="btn-primary" onClick={() => setShowModal(true)}>
                + Add Item
              </button>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="spinner"></div>
              <p>Loading your donations...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <p>No items yet. Start tracking your donations!</p>
            </div>
          ) : (
            <div className="items-list">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="item-card item-card-clickable"
                  onClick={() => handleEditItem(item)}
                >
                  <div className="item-info">
                    <h4>{item.name} {item.quantity > 1 && `(×${item.quantity})`}</h4>
                    <p>
                      {item.category} › {item.subcategory} • {item.condition.charAt(0).toUpperCase() + item.condition.slice(1)} • {item.dateAdded}
                    </p>
                  </div>
                  <div className="item-actions">
                    <span className="item-value">${(item.value * item.quantity).toFixed(2)}</span>
                    <button
                      className="btn-delete"
                      onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {items.length > 0 && (
            <div className="section-footer">
              <button className="btn-secondary" onClick={() => setShowExportModal(true)}>
                Export for Tax Software
              </button>
            </div>
          )}
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <h2>Add Donated Item</h2>

            {/* Step 1: Category */}
            <div className="picker-section">
              <label>1. Select Category</label>
              <div className="picker-grid">
                {TAX_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    className={`picker-btn ${selectedCategory?.id === cat.id ? 'selected' : ''}`}
                    onClick={() => handleCategorySelect(cat)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Subcategory */}
            {selectedCategory && (
              <div className="picker-section">
                <label>2. Select Subcategory</label>
                <div className="picker-grid">
                  {selectedCategory.subcategories.map((sub) => (
                    <button
                      key={sub.id}
                      className={`picker-btn ${selectedSubcategory?.id === sub.id ? 'selected' : ''}`}
                      onClick={() => handleSubcategorySelect(sub)}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Item Type */}
            {selectedSubcategory && (
              <div className="picker-section">
                <label>3. Select Item Type</label>
                <div className="picker-grid">
                  {selectedSubcategory.itemTypes.map((item) => (
                    <button
                      key={item.id}
                      className={`picker-btn ${selectedItemType?.id === item.id ? 'selected' : ''}`}
                      onClick={() => setSelectedItemType(item)}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Condition & Value */}
            {selectedItemType && (
              <>
                <div className="picker-section">
                  <label>4. Select Condition</label>
                  <div className="picker-grid">
                    {conditions.map((cond) => (
                      <button
                        key={cond.value}
                        className={`picker-btn ${selectedCondition === cond.value ? 'selected' : ''}`}
                        onClick={() => setSelectedCondition(cond.value)}
                      >
                        {cond.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="value-section">
                  <div className="suggested-value">
                    <span>Suggested Value (IRS Guidelines):</span>
                    <strong>${suggestedValue.toFixed(2)}</strong>
                  </div>

                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={useCustomValue}
                      onChange={(e) => setUseCustomValue(e.target.checked)}
                    />
                    Use custom value
                  </label>

                  {useCustomValue && (
                    <div className="input-group">
                      <label>Custom Value ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={customValue}
                        onChange={(e) => setCustomValue(e.target.value)}
                        placeholder={suggestedValue.toFixed(2)}
                      />
                    </div>
                  )}

                  <div className="input-group">
                    <label>Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    />
                  </div>
                </div>

                <div className="total-preview">
                  <span>Total Value:</span>
                  <strong>
                    ${((useCustomValue && customValue ? parseFloat(customValue) : suggestedValue) * quantity).toFixed(2)}
                  </strong>
                </div>
              </>
            )}

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleAddItem}
                disabled={!selectedItemType}
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}

      {showExportModal && (
        <div className="modal-overlay" onClick={() => setShowExportModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Export Donations</h2>
            <p className="export-subtitle">Choose a format compatible with your tax software</p>

            <div className="export-options">
              <button className="export-option" onClick={() => handleExport('csv')}>
                <div className="export-icon">CSV</div>
                <div className="export-details">
                  <strong>CSV Spreadsheet</strong>
                  <span>Works with TurboTax, H&R Block, TaxAct, Excel, Google Sheets</span>
                </div>
              </button>

              <button className="export-option" onClick={() => handleExport('txf')}>
                <div className="export-icon">TXF</div>
                <div className="export-details">
                  <strong>Tax Exchange Format</strong>
                  <span>Direct import into TurboTax, TaxCut, and compatible software</span>
                </div>
              </button>

              <button className="export-option" onClick={() => handleExport('pdf')}>
                <div className="export-icon">PDF</div>
                <div className="export-details">
                  <strong>Printable Summary</strong>
                  <span>Print or save as PDF for your records and tax preparer</span>
                </div>
              </button>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowExportModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showPhotoModal && (
        <div className="modal-overlay" onClick={resetPhotoModal}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <h2>Scan Items from Photo</h2>
            <p className="export-subtitle">Take a photo or upload an image of items to donate</p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoSelect}
              style={{ display: 'none' }}
            />

            {!photoPreview ? (
              <div className="photo-upload-area" onClick={() => fileInputRef.current?.click()}>
                <div className="photo-upload-icon">📷</div>
                <p>Click to take a photo or upload an image</p>
                <span>Supports JPG, PNG, HEIC</span>
              </div>
            ) : (
              <div className="photo-preview-container">
                <img src={photoPreview} alt="Preview" className="photo-preview" />
                <button
                  className="btn-secondary photo-change-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change Photo
                </button>
              </div>
            )}

            {photoPreview && !analyzing && analyzedItems.length === 0 && (
              <button className="btn-primary analyze-btn" onClick={handleAnalyzePhoto}>
                Analyze Photo with AI
              </button>
            )}

            {analyzing && (
              <div className="analyzing-state">
                <div className="spinner"></div>
                <p>Analyzing photo with AI...</p>
              </div>
            )}

            {analyzedItems.length > 0 && (
              <div className="analyzed-items">
                <h3>Items Found ({analyzedItems.length})</h3>
                <p className="analyzed-subtitle">Click an item to edit, then select items to add</p>
                <div className="analyzed-list">
                  {analyzedItems.map((item, index) => (
                    <div key={index} className="analyzed-item-wrapper">
                      {editingAnalyzedIndex === index ? (
                        <div className="analyzed-item-edit">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => handleSaveAnalyzedEdit(index, { name: e.target.value })}
                            onBlur={() => setEditingAnalyzedIndex(null)}
                            placeholder="Item name"
                            autoFocus
                          />
                          <div className="analyzed-edit-row">
                            <select
                              value={item.condition}
                              onChange={(e) => handleSaveAnalyzedEdit(index, { condition: e.target.value as Condition })}
                            >
                              {conditions.map(c => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                              ))}
                            </select>
                            <input
                              type="number"
                              value={item.estimatedValue}
                              onChange={(e) => handleSaveAnalyzedEdit(index, { estimatedValue: parseFloat(e.target.value) || 0 })}
                              step="0.01"
                              min="0"
                              placeholder="Value"
                            />
                          </div>
                          <button className="btn-secondary btn-small" onClick={() => setEditingAnalyzedIndex(null)}>
                            Done
                          </button>
                        </div>
                      ) : (
                        <label className="analyzed-item" onClick={(e) => { e.preventDefault(); handleEditAnalyzedItem(index); }}>
                          <input
                            type="checkbox"
                            checked={selectedAnalyzedItems.has(index)}
                            onChange={(e) => { e.stopPropagation(); toggleAnalyzedItem(index); }}
                          />
                          <div className="analyzed-item-info">
                            <strong>{item.name}</strong>
                            <span>{item.category} • {item.condition} • ${item.estimatedValue.toFixed(2)}</span>
                          </div>
                          <span className="edit-hint">Click to edit</span>
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={resetPhotoModal}>
                Cancel
              </button>
              {analyzedItems.length > 0 && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleAddAnalyzedItems}
                  disabled={selectedAnalyzedItems.size === 0}
                >
                  Add {selectedAnalyzedItems.size} Item{selectedAnalyzedItems.size !== 1 ? 's' : ''}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showEditModal && editingItem && (
        <div className="modal-overlay" onClick={() => { setShowEditModal(false); setEditingItem(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Item</h2>

            <div className="input-group">
              <label>Item Name</label>
              <input
                type="text"
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
              />
            </div>

            <div className="input-group">
              <label>Category</label>
              <input
                type="text"
                value={editingItem.category}
                onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
              />
            </div>

            <div className="input-group">
              <label>Subcategory</label>
              <input
                type="text"
                value={editingItem.subcategory}
                onChange={(e) => setEditingItem({ ...editingItem, subcategory: e.target.value })}
              />
            </div>

            <div className="input-group">
              <label>Condition</label>
              <select
                value={editingItem.condition}
                onChange={(e) => setEditingItem({ ...editingItem, condition: e.target.value as Condition })}
              >
                {conditions.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="input-row">
              <div className="input-group">
                <label>Value ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editingItem.value}
                  onChange={(e) => setEditingItem({ ...editingItem, value: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="input-group">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={editingItem.quantity}
                  onChange={(e) => setEditingItem({ ...editingItem, quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => { setShowEditModal(false); setEditingItem(null); }}>
                Cancel
              </button>
              <button type="button" className="btn-primary" onClick={handleSaveEdit}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
