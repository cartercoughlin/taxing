import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  WriteOffItem,
  WriteOffFilters,
  SortOptions,
  ItemCondition,
  WriteOffCategory,
  WriteOffSubcategory,
  WriteOffItemType,
} from '@/types';
import { getItemTypeById } from '@/constants/taxCategories';

interface ItemsState {
  items: WriteOffItem[];
  filters: WriteOffFilters;
  sort: SortOptions;
  selectedTaxYear: number;
  isLoading: boolean;
  error: string | null;
}

interface ItemsActions {
  // Item CRUD
  addItem: (item: WriteOffItem) => void;
  updateItem: (id: string, updates: Partial<WriteOffItem>) => void;
  deleteItem: (id: string) => void;
  setItems: (items: WriteOffItem[]) => void;

  // Filtering and sorting
  setFilters: (filters: Partial<WriteOffFilters>) => void;
  clearFilters: () => void;
  setSort: (sort: SortOptions) => void;
  setSelectedTaxYear: (year: number) => void;

  // Value calculation
  calculateItemValue: (
    itemTypeId: string,
    categoryId: string,
    subcategoryId: string,
    condition: ItemCondition,
    quantity: number
  ) => number;

  // Summaries
  getTotalValue: () => number;
  getValueByCategory: () => Record<string, number>;
  getFilteredItems: () => WriteOffItem[];

  // State
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearItems: () => void;
}

type ItemsStore = ItemsState & ItemsActions;

const currentYear = new Date().getFullYear();

const initialFilters: WriteOffFilters = {
  taxYear: currentYear,
};

const initialSort: SortOptions = {
  field: 'dateDonated',
  direction: 'desc',
};

const initialState: ItemsState = {
  items: [],
  filters: initialFilters,
  sort: initialSort,
  selectedTaxYear: currentYear,
  isLoading: false,
  error: null,
};

export const useItemsStore = create<ItemsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      addItem: (item) =>
        set((state) => ({
          items: [...state.items, item],
        })),

      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item
          ),
        })),

      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      setItems: (items) => set({ items }),

      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters },
        })),

      clearFilters: () =>
        set({
          filters: initialFilters,
        }),

      setSort: (sort) => set({ sort }),

      setSelectedTaxYear: (year) =>
        set({
          selectedTaxYear: year,
          filters: { ...get().filters, taxYear: year },
        }),

      calculateItemValue: (itemTypeId, categoryId, subcategoryId, condition, quantity) => {
        const itemType = getItemTypeById(categoryId, subcategoryId, itemTypeId);
        if (!itemType) return 0;

        const conditionValues = itemType.defaultConditionValues[condition];
        return conditionValues.typical * quantity;
      },

      getTotalValue: () => {
        const { items, selectedTaxYear } = get();
        return items
          .filter((item) => item.taxYear === selectedTaxYear)
          .reduce((sum, item) => sum + item.calculatedValue, 0);
      },

      getValueByCategory: () => {
        const { items, selectedTaxYear } = get();
        const yearItems = items.filter((item) => item.taxYear === selectedTaxYear);

        return yearItems.reduce((acc, item) => {
          const categoryId = item.category.id;
          acc[categoryId] = (acc[categoryId] || 0) + item.calculatedValue;
          return acc;
        }, {} as Record<string, number>);
      },

      getFilteredItems: () => {
        const { items, filters, sort } = get();

        let filtered = [...items];

        // Apply filters
        if (filters.taxYear) {
          filtered = filtered.filter((item) => item.taxYear === filters.taxYear);
        }
        if (filters.categoryId) {
          filtered = filtered.filter((item) => item.category.id === filters.categoryId);
        }
        if (filters.subcategoryId) {
          filtered = filtered.filter((item) => item.subcategory.id === filters.subcategoryId);
        }
        if (filters.status) {
          filtered = filtered.filter((item) => item.status === filters.status);
        }
        if (filters.condition) {
          filtered = filtered.filter((item) => item.condition === filters.condition);
        }
        if (filters.dateFrom) {
          filtered = filtered.filter((item) => item.dateDonated >= filters.dateFrom!);
        }
        if (filters.dateTo) {
          filtered = filtered.filter((item) => item.dateDonated <= filters.dateTo!);
        }
        if (filters.minValue !== undefined) {
          filtered = filtered.filter((item) => item.calculatedValue >= filters.minValue!);
        }
        if (filters.maxValue !== undefined) {
          filtered = filtered.filter((item) => item.calculatedValue <= filters.maxValue!);
        }
        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          filtered = filtered.filter(
            (item) =>
              item.description.toLowerCase().includes(query) ||
              item.category.name.toLowerCase().includes(query) ||
              item.subcategory.name.toLowerCase().includes(query) ||
              item.itemType.name.toLowerCase().includes(query)
          );
        }

        // Apply sorting
        filtered.sort((a, b) => {
          let comparison = 0;
          switch (sort.field) {
            case 'dateDonated':
              comparison = new Date(a.dateDonated).getTime() - new Date(b.dateDonated).getTime();
              break;
            case 'calculatedValue':
              comparison = a.calculatedValue - b.calculatedValue;
              break;
            case 'createdAt':
              comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
              break;
            case 'category':
              comparison = a.category.name.localeCompare(b.category.name);
              break;
          }
          return sort.direction === 'asc' ? comparison : -comparison;
        });

        return filtered;
      },

      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      clearItems: () => set({ items: [] }),
    }),
    {
      name: 'items-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        items: state.items,
        selectedTaxYear: state.selectedTaxYear,
      }),
    }
  )
);

// Selectors
export const selectItems = (state: ItemsStore) => state.items;
export const selectFilters = (state: ItemsStore) => state.filters;
export const selectSort = (state: ItemsStore) => state.sort;
export const selectSelectedTaxYear = (state: ItemsStore) => state.selectedTaxYear;
export const selectIsLoading = (state: ItemsStore) => state.isLoading;
