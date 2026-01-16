import { useCallback, useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useItemsStore } from '@/store/itemsStore';
import { useAuthStore } from '@/store/authStore';
import { useFamilyStore } from '@/store/familyStore';
import { calculateItemValue, validateItemValue } from '@/services/valueCalculationService';
import {
  WriteOffItem,
  WriteOffFilters,
  SortOptions,
  ItemCondition,
  WriteOffCategory,
  WriteOffSubcategory,
  WriteOffItemType,
  DonationRecipient,
  Document,
} from '@/types';
import { TAX_WRITE_OFF_CATEGORIES } from '@/constants/taxCategories';

interface NewItemData {
  categoryId: string;
  subcategoryId: string;
  itemTypeId: string;
  description: string;
  condition: ItemCondition;
  quantity: number;
  customValue?: number;
  dateDonated: string;
  recipientOrganization: DonationRecipient;
  notes?: string;
  documents?: Document[];
}

interface UseWriteOffItemsResult {
  items: WriteOffItem[];
  filteredItems: WriteOffItem[];
  filters: WriteOffFilters;
  sort: SortOptions;
  selectedTaxYear: number;
  totalValue: number;
  valueByCategory: Record<string, number>;
  isLoading: boolean;
  error: string | null;

  // Item operations
  addItem: (data: NewItemData) => WriteOffItem;
  updateItem: (id: string, updates: Partial<WriteOffItem>) => void;
  deleteItem: (id: string) => void;
  duplicateItem: (id: string) => WriteOffItem | null;

  // Filtering and sorting
  setFilters: (filters: Partial<WriteOffFilters>) => void;
  clearFilters: () => void;
  setSort: (sort: SortOptions) => void;
  setTaxYear: (year: number) => void;

  // Category helpers
  categories: WriteOffCategory[];
  getSubcategories: (categoryId: string) => WriteOffSubcategory[];
  getItemTypes: (categoryId: string, subcategoryId: string) => WriteOffItemType[];

  // Value calculation
  calculateValue: (
    categoryId: string,
    subcategoryId: string,
    itemTypeId: string,
    condition: ItemCondition,
    quantity: number
  ) => { value: number; warning?: string };

  // State
  clearError: () => void;
}

export const useWriteOffItems = (): UseWriteOffItemsResult => {
  const {
    items,
    filters,
    sort,
    selectedTaxYear,
    isLoading,
    error,
    addItem: storeAddItem,
    updateItem: storeUpdateItem,
    deleteItem: storeDeleteItem,
    setFilters: storeSetFilters,
    clearFilters: storeClearFilters,
    setSort: storeSetSort,
    setSelectedTaxYear,
    getFilteredItems,
    getTotalValue,
    getValueByCategory,
    setError,
  } = useItemsStore();

  const user = useAuthStore((state) => state.user);
  const currentFamily = useFamilyStore((state) => state.currentFamily);

  const filteredItems = useMemo(() => getFilteredItems(), [items, filters, sort]);
  const totalValue = useMemo(() => getTotalValue(), [items, selectedTaxYear]);
  const valueByCategory = useMemo(() => getValueByCategory(), [items, selectedTaxYear]);

  const addItem = useCallback(
    (data: NewItemData): WriteOffItem => {
      if (!user) {
        throw new Error('User must be logged in to add items');
      }

      const category = TAX_WRITE_OFF_CATEGORIES.find((c) => c.id === data.categoryId);
      const subcategory = category?.subcategories.find((s) => s.id === data.subcategoryId);
      const itemType = subcategory?.itemTypes.find((i) => i.id === data.itemTypeId);

      if (!category || !subcategory || !itemType) {
        throw new Error('Invalid category, subcategory, or item type');
      }

      const calculationResult = calculateItemValue(
        data.categoryId,
        data.subcategoryId,
        data.itemTypeId,
        data.condition,
        data.quantity,
        data.customValue
      );

      const newItem: WriteOffItem = {
        id: uuidv4(),
        userId: user.id,
        familyId: currentFamily?.id,
        taxYear: selectedTaxYear,
        category,
        subcategory,
        itemType,
        description: data.description,
        condition: data.condition,
        quantity: data.quantity,
        fairMarketValue: data.customValue || calculationResult.calculatedValue,
        calculatedValue: calculationResult.calculatedValue,
        valuationMethod: calculationResult.valuationMethod,
        dateDonated: data.dateDonated,
        recipientOrganization: data.recipientOrganization,
        documents: data.documents || [],
        status: 'draft',
        notes: data.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storeAddItem(newItem);
      return newItem;
    },
    [user, currentFamily, selectedTaxYear, storeAddItem]
  );

  const updateItem = useCallback(
    (id: string, updates: Partial<WriteOffItem>) => {
      // Recalculate value if condition or quantity changed
      if (updates.condition || updates.quantity) {
        const item = items.find((i) => i.id === id);
        if (item) {
          const calculationResult = calculateItemValue(
            item.category.id,
            item.subcategory.id,
            item.itemType.id,
            updates.condition || item.condition,
            updates.quantity || item.quantity
          );
          updates.calculatedValue = calculationResult.calculatedValue;
          updates.valuationMethod = calculationResult.valuationMethod;
        }
      }

      storeUpdateItem(id, updates);
    },
    [items, storeUpdateItem]
  );

  const deleteItem = useCallback(
    (id: string) => {
      storeDeleteItem(id);
    },
    [storeDeleteItem]
  );

  const duplicateItem = useCallback(
    (id: string): WriteOffItem | null => {
      const original = items.find((i) => i.id === id);
      if (!original || !user) return null;

      const duplicated: WriteOffItem = {
        ...original,
        id: uuidv4(),
        description: `${original.description} (Copy)`,
        status: 'draft',
        documents: [], // Don't duplicate documents
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        approvedBy: undefined,
        approvedAt: undefined,
      };

      storeAddItem(duplicated);
      return duplicated;
    },
    [items, user, storeAddItem]
  );

  const setFilters = useCallback(
    (newFilters: Partial<WriteOffFilters>) => {
      storeSetFilters(newFilters);
    },
    [storeSetFilters]
  );

  const clearFilters = useCallback(() => {
    storeClearFilters();
  }, [storeClearFilters]);

  const setSort = useCallback(
    (newSort: SortOptions) => {
      storeSetSort(newSort);
    },
    [storeSetSort]
  );

  const setTaxYear = useCallback(
    (year: number) => {
      setSelectedTaxYear(year);
    },
    [setSelectedTaxYear]
  );

  const getSubcategories = useCallback((categoryId: string): WriteOffSubcategory[] => {
    const category = TAX_WRITE_OFF_CATEGORIES.find((c) => c.id === categoryId);
    return category?.subcategories || [];
  }, []);

  const getItemTypes = useCallback(
    (categoryId: string, subcategoryId: string): WriteOffItemType[] => {
      const category = TAX_WRITE_OFF_CATEGORIES.find((c) => c.id === categoryId);
      const subcategory = category?.subcategories.find((s) => s.id === subcategoryId);
      return subcategory?.itemTypes || [];
    },
    []
  );

  const calculateValue = useCallback(
    (
      categoryId: string,
      subcategoryId: string,
      itemTypeId: string,
      condition: ItemCondition,
      quantity: number
    ): { value: number; warning?: string } => {
      const result = calculateItemValue(
        categoryId,
        subcategoryId,
        itemTypeId,
        condition,
        quantity
      );

      const validation = validateItemValue(
        categoryId,
        subcategoryId,
        itemTypeId,
        condition,
        result.calculatedValue / quantity
      );

      return {
        value: result.calculatedValue,
        warning: validation.warning,
      };
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, [setError]);

  return {
    items,
    filteredItems,
    filters,
    sort,
    selectedTaxYear,
    totalValue,
    valueByCategory,
    isLoading,
    error,
    addItem,
    updateItem,
    deleteItem,
    duplicateItem,
    setFilters,
    clearFilters,
    setSort,
    setTaxYear,
    categories: TAX_WRITE_OFF_CATEGORIES,
    getSubcategories,
    getItemTypes,
    calculateValue,
    clearError,
  };
};

export default useWriteOffItems;
