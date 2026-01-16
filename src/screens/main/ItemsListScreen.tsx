import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Input, Select } from '@/components/common';
import { ItemCard } from '@/components/items';
import { useWriteOffItems } from '@/hooks/useWriteOffItems';
import { WriteOffItem, SortOptions } from '@/types';
import { TAX_WRITE_OFF_CATEGORIES } from '@/constants/taxCategories';

const SORT_OPTIONS = [
  { value: 'dateDonated_desc', label: 'Date (Newest First)' },
  { value: 'dateDonated_asc', label: 'Date (Oldest First)' },
  { value: 'calculatedValue_desc', label: 'Value (Highest First)' },
  { value: 'calculatedValue_asc', label: 'Value (Lowest First)' },
  { value: 'category_asc', label: 'Category (A-Z)' },
];

export const ItemsListScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {
    filteredItems,
    selectedTaxYear,
    totalValue,
    deleteItem,
    setFilters,
    setSort,
    filters,
    sort,
  } = useWriteOffItems();

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(
    route.params?.categoryId || ''
  );

  // Apply local search filter
  const displayedItems = useMemo(() => {
    let items = filteredItems;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.description.toLowerCase().includes(query) ||
          item.itemType.name.toLowerCase().includes(query) ||
          item.category.name.toLowerCase().includes(query)
      );
    }

    if (selectedCategory) {
      items = items.filter((item) => item.category.id === selectedCategory);
    }

    return items;
  }, [filteredItems, searchQuery, selectedCategory]);

  const handleItemPress = (item: WriteOffItem) => {
    navigation.navigate('ItemDetail', { itemId: item.id });
  };

  const handleDeleteItem = (item: WriteOffItem) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.itemType.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteItem(item.id),
        },
      ]
    );
  };

  const handleSortChange = (value: string) => {
    const [field, direction] = value.split('_') as [
      SortOptions['field'],
      SortOptions['direction']
    ];
    setSort({ field, direction });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...TAX_WRITE_OFF_CATEGORIES.map((cat) => ({
      value: cat.id,
      label: cat.name,
    })),
  ];

  const renderItem = ({ item }: { item: WriteOffItem }) => (
    <ItemCard
      item={item}
      onPress={() => handleItemPress(item)}
      onDelete={() => handleDeleteItem(item)}
    />
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#718096" />
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search items..."
          style={styles.searchInput}
        />
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons
            name={showFilters ? 'options' : 'options-outline'}
            size={20}
            color="#1a365d"
          />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersContainer}>
          <Select
            label="Category"
            value={selectedCategory}
            options={categoryOptions}
            onValueChange={setSelectedCategory}
          />
          <Select
            label="Sort By"
            value={`${sort.field}_${sort.direction}`}
            options={SORT_OPTIONS}
            onValueChange={handleSortChange}
          />
        </View>
      )}

      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>
          {displayedItems.length} item{displayedItems.length !== 1 ? 's' : ''}
        </Text>
        <Text style={styles.summaryValue}>
          Total: {formatCurrency(
            displayedItems.reduce((sum, item) => sum + item.calculatedValue, 0)
          )}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Ionicons name="document-outline" size={64} color="#cbd5e0" />
      <Text style={styles.emptyTitle}>No Items Found</Text>
      <Text style={styles.emptyText}>
        {searchQuery || selectedCategory
          ? 'Try adjusting your filters'
          : 'Add your first donation item'}
      </Text>
      {!searchQuery && !selectedCategory && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddItem')}
        >
          <Text style={styles.addButtonText}>Add Item</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={displayedItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddItem')}
      >
        <Ionicons name="add" size={28} color="#ffffff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7fafc',
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  header: {
    padding: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchInput: {
    flex: 1,
    marginBottom: 0,
    borderWidth: 0,
  },
  filterButton: {
    padding: 8,
  },
  filtersContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  summaryText: {
    fontSize: 14,
    color: '#718096',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#38a169',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2d3748',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#718096',
    marginTop: 8,
    textAlign: 'center',
  },
  addButton: {
    marginTop: 24,
    backgroundColor: '#1a365d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#38a169',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});

export default ItemsListScreen;
