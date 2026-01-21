import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import { TAX_CATEGORIES, getItemValue } from '../data/taxCategories'
import { supabase } from '../lib/supabase'
import type { ItemType, Condition, Category, Subcategory } from '../data/taxCategories'

type ExportFormat = 'csv' | 'txf' | 'pdf' | 'form8283'

type AcquisitionMethod = 'purchase' | 'gift' | 'inheritance' | 'exchange' | 'other'
type FMVMethod = 'thrift_shop' | 'comparable_sales' | 'appraisal' | 'replacement_cost' | 'other'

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
  // Form 8283 fields
  doneeName: string
  doneeAddress: string
  dateAcquired: string
  howAcquired: AcquisitionMethod
  costBasis: number
  fmvMethod: FMVMethod
}

const acquisitionMethods: { value: AcquisitionMethod; label: string }[] = [
  { value: 'purchase', label: 'Purchase' },
  { value: 'gift', label: 'Gift' },
  { value: 'inheritance', label: 'Inheritance' },
  { value: 'exchange', label: 'Exchange' },
  { value: 'other', label: 'Other' },
]

const fmvMethods: { value: FMVMethod; label: string }[] = [
  { value: 'thrift_shop', label: 'Thrift Shop Value' },
  { value: 'comparable_sales', label: 'Comparable Sales' },
  { value: 'appraisal', label: 'Appraisal' },
  { value: 'replacement_cost', label: 'Replacement Cost' },
  { value: 'other', label: 'Other' },
]

interface Donee {
  id: string
  name: string
  address: string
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
        // Form 8283 fields with defaults for existing records
        doneeName: row.donee_name || '',
        doneeAddress: row.donee_address || '',
        dateAcquired: row.date_acquired || '',
        howAcquired: row.how_acquired || 'purchase',
        costBasis: row.cost_basis || 0,
        fmvMethod: row.fmv_method || 'thrift_shop',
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
  const [editCategory, setEditCategory] = useState<Category | null>(null)
  const [editSubcategory, setEditSubcategory] = useState<Subcategory | null>(null)
  const [editItemType, setEditItemType] = useState<ItemType | null>(null)

  // Tax year state
  const [taxYear, setTaxYear] = useState(new Date().getFullYear())

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const totalPages = Math.ceil(items.length / itemsPerPage)
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return items.slice(start, start + itemsPerPage)
  }, [items, currentPage])

  // Reset to page 1 when items change significantly
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages)
    }
  }, [totalPages, currentPage])

  // Category picker state
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState<Subcategory | null>(null)
  const [selectedItemType, setSelectedItemType] = useState<ItemType | null>(null)
  const [selectedCondition, setSelectedCondition] = useState<Condition>('good')
  const [quantity, setQuantity] = useState(1)
  const [customValue, setCustomValue] = useState<string>('')
  const [useCustomValue, setUseCustomValue] = useState(false)

  // Form 8283 fields state
  const [selectedDoneeId, setSelectedDoneeId] = useState<string>('')
  const [dateAcquired, setDateAcquired] = useState('')
  const [howAcquired, setHowAcquired] = useState<AcquisitionMethod>('purchase')
  const [costBasis, setCostBasis] = useState<string>('')
  const [fmvMethod, setFmvMethod] = useState<FMVMethod>('thrift_shop')
  const [form8283Expanded, setForm8283Expanded] = useState(false)
  const [editForm8283Expanded, setEditForm8283Expanded] = useState(false)

  // Donee management
  const [donees, setDonees] = useState<Donee[]>([])
  const [showAddDoneeModal, setShowAddDoneeModal] = useState(false)
  const [newDoneeName, setNewDoneeName] = useState('')
  const [newDoneeAddress, setNewDoneeAddress] = useState('')

  // Load donees from Supabase
  const loadDonees = useCallback(async () => {
    if (!user?.id) return

    const { data, error } = await supabase
      .from('donees')
      .select('*')
      .eq('user_id', user.id)
      .order('name')

    if (error) {
      console.error('Error loading donees:', error)
      // Fallback to localStorage
      const stored = localStorage.getItem(`donees-${user.id}`)
      if (stored) setDonees(JSON.parse(stored))
    } else if (data) {
      setDonees(data.map(d => ({ id: d.id, name: d.name, address: d.address })))
    }
  }, [user?.id])

  useEffect(() => {
    loadDonees()
  }, [loadDonees])

  const handleAddDonee = async () => {
    if (!newDoneeName || !user?.id) return

    const newDonee: Donee = {
      id: Date.now().toString(),
      name: newDoneeName,
      address: newDoneeAddress,
    }

    // Optimistically update UI
    setDonees([...donees, newDonee])
    setSelectedDoneeId(newDonee.id)
    setShowAddDoneeModal(false)
    setNewDoneeName('')
    setNewDoneeAddress('')

    // Try to save to Supabase
    const { error } = await supabase.from('donees').insert({
      id: newDonee.id,
      user_id: user.id,
      name: newDonee.name,
      address: newDonee.address,
    })

    if (error) {
      console.error('Error saving donee:', error)
      // Fallback to localStorage
      const updated = [...donees, newDonee]
      localStorage.setItem(`donees-${user.id}`, JSON.stringify(updated))
    }
  }

  const getSelectedDonee = () => donees.find(d => d.id === selectedDoneeId)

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
    // Reset Form 8283 fields
    setSelectedDoneeId('')
    setDateAcquired('')
    setHowAcquired('purchase')
    setCostBasis('')
    setFmvMethod('thrift_shop')
  }

  const handleAddItem = async () => {
    if (!selectedItemType || !selectedCategory || !selectedSubcategory || !user?.id) return

    const value = useCustomValue && customValue ? parseFloat(customValue) : suggestedValue
    const donee = getSelectedDonee()
    const newItem: Item = {
      id: Date.now().toString(),
      name: selectedItemType.name,
      category: selectedCategory.name,
      subcategory: selectedSubcategory.name,
      itemType: selectedItemType,
      condition: selectedCondition,
      value,
      quantity,
      dateAdded: new Date().toLocaleDateString(),
      // Form 8283 fields
      doneeName: donee?.name || '',
      doneeAddress: donee?.address || '',
      dateAcquired: dateAcquired,
      howAcquired: howAcquired,
      costBasis: costBasis ? parseFloat(costBasis) : 0,
      fmvMethod: fmvMethod,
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
      // Form 8283 fields
      donee_name: newItem.doneeName,
      donee_address: newItem.doneeAddress,
      date_acquired: newItem.dateAcquired,
      how_acquired: newItem.howAcquired,
      cost_basis: newItem.costBasis,
      fmv_method: newItem.fmvMethod,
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

    // Find matching category/subcategory/itemType from TAX_CATEGORIES
    const cat = TAX_CATEGORIES.find(c => c.name === item.category)
    setEditCategory(cat || null)

    const sub = cat?.subcategories.find(s => s.name === item.subcategory)
    setEditSubcategory(sub || null)

    // Try to find item type by name
    const itemType = sub?.itemTypes.find(t => t.name === item.name)
    setEditItemType(itemType || item.itemType || null)

    setShowEditModal(true)
  }

  // Calculate suggested value for edit modal
  const editSuggestedValue = useMemo(() => {
    if (!editItemType || !editingItem) return 0
    return getItemValue(editItemType, editingItem.condition)
  }, [editItemType, editingItem?.condition])

  const handleSaveEdit = async () => {
    if (!editingItem || !user?.id) return

    // Optimistically update UI
    setItems(items.map(item =>
      item.id === editingItem.id ? editingItem : item
    ))
    setShowEditModal(false)

    // Update in Supabase with all fields including Form 8283
    const { error } = await supabase
      .from('donations')
      .update({
        name: editingItem.name,
        category: editingItem.category,
        subcategory: editingItem.subcategory,
        condition: editingItem.condition,
        value: editingItem.value,
        quantity: editingItem.quantity,
        // Form 8283 fields
        donee_name: editingItem.doneeName,
        donee_address: editingItem.doneeAddress,
        date_acquired: editingItem.dateAcquired,
        how_acquired: editingItem.howAcquired,
        cost_basis: editingItem.costBasis,
        fmv_method: editingItem.fmvMethod,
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
    // Enhanced CSV with Form 8283 fields for online tax software
    const headers = [
      'Item Name',
      'Category',
      'Condition',
      'Fair Market Value',
      'Quantity',
      'Total Value',
      'Date Donated',
      'Donee Organization',
      'Donee Address',
      'Date Acquired',
      'How Acquired',
      'Cost Basis',
      'FMV Method'
    ]
    const rows = items.map(item => [
      item.name,
      `${item.category} > ${item.subcategory}`,
      item.condition.charAt(0).toUpperCase() + item.condition.slice(1),
      item.value.toFixed(2),
      item.quantity,
      (item.value * item.quantity).toFixed(2),
      item.dateAdded,
      item.doneeName || '',
      item.doneeAddress || '',
      item.dateAcquired || '',
      acquisitionMethods.find(m => m.value === item.howAcquired)?.label || item.howAcquired,
      item.costBasis?.toFixed(2) || '0.00',
      fmvMethods.find(m => m.value === item.fmvMethod)?.label || item.fmvMethod
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    // Add summary section for easy reference
    const summary = `\n\n"SUMMARY FOR TAX SOFTWARE ENTRY"\n"Tax Year","${taxYear}"\n"Total Items Donated","${items.reduce((sum, i) => sum + i.quantity, 0)}"\n"Total Fair Market Value","$${totalValue.toFixed(2)}"\n"Form Required","${totalValue > 500 ? 'Form 8283 (Noncash over $500)' : 'None (under $500)'}"`

    downloadFile(csvContent + summary, `charitable-donations-${taxYear}.csv`, 'text/csv')
  }

  const exportToTXF = () => {
    // TXF (Tax Exchange Format) v042 for TurboTax Desktop and H&R Block Desktop
    // Reference: https://taxdataexchange.org/docs/txf/v042/txf-spec.html
    // Note: TurboTax Online does NOT support TXF import - only Desktop versions
    const lines = [
      'V042', // TXF version 042
      'Adeduce', // Software name
      `D01/01/${taxYear}`, // Start date
      `D12/31/${taxYear}`, // End date
      '^', // End of header
    ]

    // Reference 485 = "Non-cash charity contrib" (Schedule A, Line 17)
    // Per TXF spec, this is record format 1 (summary with amount)
    lines.push('TD') // Type: Detail record
    lines.push('N485') // Reference 485: Non-cash charitable contributions
    lines.push('C1') // Copy 1
    lines.push(`$-${totalValue.toFixed(2)}`) // Amount (negative = expense)
    lines.push('^') // End of record

    // Add itemized details as separate records with descriptions
    items.forEach(item => {
      const itemTotal = item.value * item.quantity
      lines.push('TD')
      lines.push('N485')
      lines.push('C1')
      lines.push(`$-${itemTotal.toFixed(2)}`)
      lines.push(`P${item.name}`) // Payee/description field
      lines.push(`M${item.category} - ${item.subcategory}, ${item.condition} condition, qty ${item.quantity}`) // Memo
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

  const exportToForm8283 = () => {
    // Group items by donee for Form 8283 Section A
    const itemsByDonee = items.reduce((acc, item) => {
      const donee = item.doneeName || 'Unknown Organization'
      if (!acc[donee]) {
        acc[donee] = { address: item.doneeAddress || '', items: [] }
      }
      acc[donee].items.push(item)
      return acc
    }, {} as Record<string, { address: string; items: Item[] }>)

    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Form 8283 - Noncash Charitable Contributions - Tax Year ${taxYear}</title>
  <style>
    @page { size: letter; margin: 0.5in; }
    body { font-family: Arial, sans-serif; font-size: 11px; line-height: 1.4; color: #000; }
    h1 { font-size: 18px; text-align: center; margin-bottom: 5px; }
    h2 { font-size: 14px; margin: 20px 0 10px; border-bottom: 2px solid #000; padding-bottom: 5px; }
    h3 { font-size: 12px; margin: 15px 0 8px; }
    .header { text-align: center; margin-bottom: 20px; }
    .header p { margin: 2px 0; }
    .form-number { font-size: 10px; color: #666; }
    .section { margin-bottom: 20px; page-break-inside: avoid; }
    .donee-header { background: #f0f0f0; padding: 10px; margin-bottom: 10px; }
    .donee-name { font-weight: bold; font-size: 13px; }
    .donee-address { color: #666; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 10px; }
    th { background: #e8e8e8; font-weight: 600; }
    .number { text-align: right; }
    .total-row { font-weight: bold; background: #f5f5f5; }
    .summary-box { background: #f8f8f8; border: 2px solid #333; padding: 15px; margin: 20px 0; }
    .summary-row { display: flex; justify-content: space-between; margin: 5px 0; }
    .instructions { font-size: 9px; color: #666; margin-top: 20px; padding-top: 10px; border-top: 1px solid #ccc; }
    @media print { body { margin: 0; } .page-break { page-break-before: always; } }
  </style>
</head>
<body>
  <div class="header">
    <p class="form-number">Information for IRS Form 8283</p>
    <h1>Noncash Charitable Contributions</h1>
    <p>Tax Year ${taxYear} | Generated ${new Date().toLocaleDateString()}</p>
  </div>

  <div class="summary-box">
    <h3 style="margin-top:0">Summary</h3>
    <div class="summary-row"><span>Total Items Donated:</span><span>${items.reduce((sum, i) => sum + i.quantity, 0)}</span></div>
    <div class="summary-row"><span>Total Fair Market Value:</span><span><strong>$${totalValue.toFixed(2)}</strong></span></div>
    <div class="summary-row"><span>Form 8283 Required:</span><span>${totalValue > 500 ? 'Yes - Section A (donations over $500)' : 'No (total under $500)'}</span></div>
    ${totalValue > 5000 ? '<div class="summary-row"><span style="color:red">Note:</span><span style="color:red">Items over $5,000 require Section B and qualified appraisal</span></div>' : ''}
  </div>

  <h2>Section A - Donated Property of $5,000 or Less</h2>
  <p style="font-size:10px;color:#666">Complete for groups of similar items totaling more than $500 but not more than $5,000</p>

  ${Object.entries(itemsByDonee).map(([doneeName, { address, items: doneeItems }]) => `
    <div class="section">
      <div class="donee-header">
        <div class="donee-name">Donee: ${doneeName}</div>
        ${address ? `<div class="donee-address">${address}</div>` : ''}
      </div>

      <table>
        <thead>
          <tr>
            <th style="width:25%">Description</th>
            <th style="width:12%">Date Acquired</th>
            <th style="width:12%">How Acquired</th>
            <th style="width:12%">Date Donated</th>
            <th style="width:10%" class="number">Cost Basis</th>
            <th style="width:10%" class="number">FMV</th>
            <th style="width:12%">FMV Method</th>
            <th style="width:7%" class="number">Qty</th>
          </tr>
        </thead>
        <tbody>
          ${doneeItems.map(item => `
            <tr>
              <td>${item.name} (${item.condition})</td>
              <td>${item.dateAcquired || 'Various'}</td>
              <td>${acquisitionMethods.find(m => m.value === item.howAcquired)?.label || 'Purchase'}</td>
              <td>${item.dateAdded}</td>
              <td class="number">$${(item.costBasis || 0).toFixed(2)}</td>
              <td class="number">$${item.value.toFixed(2)}</td>
              <td>${fmvMethods.find(m => m.value === item.fmvMethod)?.label || 'Thrift Shop'}</td>
              <td class="number">${item.quantity}</td>
            </tr>
          `).join('')}
          <tr class="total-row">
            <td colspan="5">Subtotal for ${doneeName}</td>
            <td class="number">$${doneeItems.reduce((sum, i) => sum + (i.value * i.quantity), 0).toFixed(2)}</td>
            <td></td>
            <td class="number">${doneeItems.reduce((sum, i) => sum + i.quantity, 0)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `).join('')}

  <div class="total-row" style="font-size:14px; padding:15px; background:#333; color:white; margin-top:20px;">
    <strong>TOTAL FAIR MARKET VALUE: $${totalValue.toFixed(2)}</strong>
  </div>

  <div class="instructions">
    <h3>Filing Instructions</h3>
    <ul>
      <li>Attach Form 8283 to your Form 1040 if total noncash contributions exceed $500</li>
      <li>Section A: For donated property valued at $5,000 or less (per item or group of similar items)</li>
      <li>Section B: Required for items valued over $5,000 - needs qualified appraisal and donee acknowledgment</li>
      <li>Keep this document and donation receipts for your records</li>
      <li>Fair market values based on IRS Publication 561 guidelines (thrift shop value method)</li>
    </ul>
  </div>
</body>
</html>`

    downloadFile(html, `form-8283-${taxYear}.html`, 'text/html')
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
      case 'form8283':
        exportToForm8283()
        break
    }
    setShowExportModal(false)
  }

  // State for HEIC conversion
  const [convertingHeic, setConvertingHeic] = useState(false)

  // Convert HEIC using canvas (works in Safari which has native HEIC support)
  const convertHeicWithCanvas = async (file: File): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const img = new Image()
      const url = URL.createObjectURL(file)

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            resolve(null)
            return
          }
          ctx.drawImage(img, 0, 0)
          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(url)
              resolve(blob)
            },
            'image/jpeg',
            0.9
          )
        } catch {
          URL.revokeObjectURL(url)
          resolve(null)
        }
      }

      img.onerror = () => {
        URL.revokeObjectURL(url)
        resolve(null)
      }

      img.src = url
    })
  }

  // Photo handling functions
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setAnalyzedItems([])
    setSelectedAnalyzedItems(new Set())
    setPhotoPreview(null)

    // Check if file is HEIC format
    const isHeic = file.type === 'image/heic' ||
                   file.type === 'image/heif' ||
                   file.name.toLowerCase().endsWith('.heic') ||
                   file.name.toLowerCase().endsWith('.heif')

    let fileToRead: Blob = file

    if (isHeic) {
      setConvertingHeic(true)
      try {
        // First try native browser support (Safari) using canvas
        const canvasResult = await convertHeicWithCanvas(file)
        if (canvasResult) {
          fileToRead = canvasResult
          console.log('HEIC converted via canvas')
        } else {
          // Fall back to heic2any library
          const heic2any = (await import('heic2any')).default
          const convertedBlob = await heic2any({
            blob: file,
            toType: 'image/jpeg',
            quality: 0.8,
          })
          fileToRead = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob
          console.log('HEIC converted via heic2any')
        }
      } catch (error) {
        console.error('HEIC conversion error:', error)
        setConvertingHeic(false)
        alert('Unable to convert HEIC image. Please convert to JPG first:\n\niPhone: Settings > Camera > Formats > Most Compatible\n\nOr use the Photos app to export as JPG.')
        return
      } finally {
        setConvertingHeic(false)
      }
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setPhotoPreview(result)
    }
    reader.onerror = () => {
      alert('Failed to read image file. Please try a different format (JPG, PNG).')
    }
    reader.readAsDataURL(fileToRead)
  }

  // Compress image for API upload (max 1600px, JPEG quality 0.7)
  const compressImage = (dataUrl: string, maxSize = 1600, quality = 0.7): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img

        // Scale down if larger than maxSize
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = (height / width) * maxSize
            width = maxSize
          } else {
            width = (width / height) * maxSize
            height = maxSize
          }
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Failed to get canvas context'))
          return
        }

        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = dataUrl
    })
  }

  const handleAnalyzePhoto = async () => {
    if (!photoPreview) return

    setAnalyzing(true)
    try {
      // Compress image before sending to avoid 413 payload too large error
      const compressedImage = await compressImage(photoPreview)

      const response = await fetch('/api/analyze-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: compressedImage }),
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
          // Form 8283 fields with defaults - user can edit later
          doneeName: '',
          doneeAddress: '',
          dateAcquired: '',
          howAcquired: 'purchase',
          costBasis: 0,
          fmvMethod: 'thrift_shop',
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
      // Form 8283 fields
      donee_name: item.doneeName,
      donee_address: item.doneeAddress,
      date_acquired: item.dateAcquired,
      how_acquired: item.howAcquired,
      cost_basis: item.costBasis,
      fmv_method: item.fmvMethod,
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

  // Category emoji mapping
  const getCategoryEmoji = (category: string): string => {
    const emojiMap: Record<string, string> = {
      'Clothing': '👔',
      'Household Items': '🏠',
      'Electronics': '📱',
      'Sports & Recreation': '⚽',
      'Books & Media': '📚',
      'Toys & Games': '🎮',
      'Tools & Equipment': '🔧',
      'Vehicles & Large Items': '🚗',
    }
    return emojiMap[category] || '📦'
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-brand">
          <img src="/icon-192.png" alt="deduce" className="header-logo" />
          <h1>deduce</h1>
        </div>
        <div className="user-menu">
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
            <>
              <div className="items-list">
                {paginatedItems.map((item) => (
                  <div
                    key={item.id}
                    className="item-card item-card-clickable"
                    onClick={() => handleEditItem(item)}
                  >
                    <div className="item-emoji">{getCategoryEmoji(item.category)}</div>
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

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    ← Prev
                  </button>
                  <span className="pagination-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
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

                {/* Form 8283 Fields - Collapsible */}
                <div className="form8283-section">
                  <button
                    type="button"
                    className="form8283-toggle"
                    onClick={() => setForm8283Expanded(!form8283Expanded)}
                  >
                    <span className={`toggle-arrow ${form8283Expanded ? 'expanded' : ''}`}>▶</span>
                    <h3>Form 8283 Information <span className="optional-badge">Optional</span></h3>
                  </button>

                  {form8283Expanded && (
                    <div className="form8283-content">
                      <div className="input-group">
                        <label>Donee Organization</label>
                        <div className="donee-select-row">
                          <select
                            value={selectedDoneeId}
                            onChange={(e) => setSelectedDoneeId(e.target.value)}
                          >
                            <option value="">Select organization...</option>
                            {donees.map(d => (
                              <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn-add-donee"
                            onClick={() => setShowAddDoneeModal(true)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="input-row">
                        <div className="input-group">
                          <label>Date Acquired</label>
                          <input
                            type="date"
                            value={dateAcquired}
                            onChange={(e) => setDateAcquired(e.target.value)}
                          />
                        </div>
                        <div className="input-group">
                          <label>How Acquired</label>
                          <select
                            value={howAcquired}
                            onChange={(e) => setHowAcquired(e.target.value as AcquisitionMethod)}
                          >
                            {acquisitionMethods.map(m => (
                              <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="input-row">
                        <div className="input-group">
                          <label>Cost Basis ($)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={costBasis}
                            onChange={(e) => setCostBasis(e.target.value)}
                            placeholder="0.00"
                          />
                        </div>
                        <div className="input-group">
                          <label>FMV Method</label>
                          <select
                            value={fmvMethod}
                            onChange={(e) => setFmvMethod(e.target.value as FMVMethod)}
                          >
                            {fmvMethods.map(m => (
                              <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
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
              <button className="export-option" onClick={() => handleExport('txf')}>
                <div className="export-icon">TXF</div>
                <div className="export-details">
                  <strong>TurboTax / H&R Block Desktop</strong>
                  <span>Direct import via File → Import (Desktop versions only)</span>
                </div>
              </button>

              <button className="export-option" onClick={() => handleExport('csv')}>
                <div className="export-icon">CSV</div>
                <div className="export-details">
                  <strong>Spreadsheet (Manual Entry)</strong>
                  <span>Reference for TurboTax Online, TaxAct, or your tax preparer</span>
                </div>
              </button>

              <button className="export-option" onClick={() => handleExport('pdf')}>
                <div className="export-icon">PDF</div>
                <div className="export-details">
                  <strong>Printable Summary</strong>
                  <span>Basic summary for your records</span>
                </div>
              </button>

              <button className="export-option export-option-highlight" onClick={() => handleExport('form8283')}>
                <div className="export-icon">8283</div>
                <div className="export-details">
                  <strong>Form 8283 (Noncash Contributions)</strong>
                  <span>Required for donations over $500 - IRS format</span>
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

            {convertingHeic ? (
              <div className="analyzing-state">
                <div className="spinner"></div>
                <p>Converting HEIC image...</p>
              </div>
            ) : !photoPreview ? (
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
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Item</h2>
              <button
                className="modal-close"
                onClick={() => { setShowEditModal(false); setEditingItem(null); }}
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <div className="input-group">
              <label>Item Name</label>
              <input
                type="text"
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
              />
            </div>

            {/* Category Picker */}
            <div className="picker-section">
              <label>Category</label>
              <div className="picker-grid">
                {TAX_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    className={`picker-btn ${editCategory?.id === cat.id ? 'selected' : ''}`}
                    onClick={() => {
                      setEditCategory(cat)
                      setEditSubcategory(null)
                      setEditItemType(null)
                      setEditingItem({ ...editingItem, category: cat.name, subcategory: '', name: editingItem.name })
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Subcategory Picker */}
            {editCategory && (
              <div className="picker-section">
                <label>Subcategory</label>
                <div className="picker-grid">
                  {editCategory.subcategories.map((sub) => (
                    <button
                      key={sub.id}
                      className={`picker-btn ${editSubcategory?.id === sub.id ? 'selected' : ''}`}
                      onClick={() => {
                        setEditSubcategory(sub)
                        setEditItemType(null)
                        setEditingItem({ ...editingItem, subcategory: sub.name })
                      }}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Item Type Picker */}
            {editSubcategory && (
              <div className="picker-section">
                <label>Item Type</label>
                <div className="picker-grid">
                  {editSubcategory.itemTypes.map((item) => (
                    <button
                      key={item.id}
                      className={`picker-btn ${editItemType?.id === item.id ? 'selected' : ''}`}
                      onClick={() => {
                        setEditItemType(item)
                        setEditingItem({ ...editingItem, name: item.name })
                      }}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Condition Picker */}
            <div className="picker-section">
              <label>Condition</label>
              <div className="picker-grid">
                {conditions.map((cond) => (
                  <button
                    key={cond.value}
                    className={`picker-btn ${editingItem.condition === cond.value ? 'selected' : ''}`}
                    onClick={() => setEditingItem({ ...editingItem, condition: cond.value })}
                  >
                    {cond.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Value Section with Suggested Value */}
            <div className="value-section">
              {editItemType && editSuggestedValue > 0 && (
                <div className="suggested-value">
                  <span>Suggested Value (IRS Guidelines):</span>
                  <strong>${editSuggestedValue.toFixed(2)}</strong>
                  {editingItem.value !== editSuggestedValue && (
                    <button
                      type="button"
                      className="btn-apply-suggested"
                      onClick={() => setEditingItem({ ...editingItem, value: editSuggestedValue })}
                    >
                      Apply
                    </button>
                  )}
                </div>
              )}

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

              <div className="total-preview">
                <span>Total Value:</span>
                <strong>${(editingItem.value * editingItem.quantity).toFixed(2)}</strong>
              </div>
            </div>

            {/* Form 8283 Fields - Collapsible */}
            <div className="form8283-section">
              <button
                type="button"
                className="form8283-toggle"
                onClick={() => setEditForm8283Expanded(!editForm8283Expanded)}
              >
                <span className={`toggle-arrow ${editForm8283Expanded ? 'expanded' : ''}`}>▶</span>
                <h3>Form 8283 Information <span className="optional-badge">Optional</span></h3>
              </button>

              {editForm8283Expanded && (
                <div className="form8283-content">
                  <div className="input-group">
                    <label>Donee Organization</label>
                    <div className="donee-select-row">
                      <select
                        value={donees.find(d => d.name === editingItem.doneeName)?.id || ''}
                        onChange={(e) => {
                          const donee = donees.find(d => d.id === e.target.value)
                          setEditingItem({
                            ...editingItem,
                            doneeName: donee?.name || '',
                            doneeAddress: donee?.address || ''
                          })
                        }}
                      >
                        <option value="">Select organization...</option>
                        {donees.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn-add-donee"
                        onClick={() => setShowAddDoneeModal(true)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="input-row">
                    <div className="input-group">
                      <label>Date Acquired</label>
                      <input
                        type="date"
                        value={editingItem.dateAcquired}
                        onChange={(e) => setEditingItem({ ...editingItem, dateAcquired: e.target.value })}
                      />
                    </div>
                    <div className="input-group">
                      <label>How Acquired</label>
                      <select
                        value={editingItem.howAcquired}
                        onChange={(e) => setEditingItem({ ...editingItem, howAcquired: e.target.value as AcquisitionMethod })}
                      >
                        {acquisitionMethods.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="input-row">
                    <div className="input-group">
                      <label>Cost Basis ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={editingItem.costBasis}
                        onChange={(e) => setEditingItem({ ...editingItem, costBasis: parseFloat(e.target.value) || 0 })}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="input-group">
                      <label>FMV Method</label>
                      <select
                        value={editingItem.fmvMethod}
                        onChange={(e) => setEditingItem({ ...editingItem, fmvMethod: e.target.value as FMVMethod })}
                      >
                        {fmvMethods.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}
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

      {/* Add Donee Modal */}
      {showAddDoneeModal && (
        <div className="modal-overlay" onClick={() => setShowAddDoneeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Donee Organization</h2>

            <div className="input-group">
              <label>Organization Name *</label>
              <input
                type="text"
                value={newDoneeName}
                onChange={(e) => setNewDoneeName(e.target.value)}
                placeholder="e.g., Goodwill Industries"
              />
            </div>

            <div className="input-group">
              <label>Address</label>
              <input
                type="text"
                value={newDoneeAddress}
                onChange={(e) => setNewDoneeAddress(e.target.value)}
                placeholder="e.g., 123 Main St, City, State ZIP"
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowAddDoneeModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleAddDonee}
                disabled={!newDoneeName}
              >
                Add Organization
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
