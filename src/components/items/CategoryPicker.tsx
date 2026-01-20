import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WriteOffCategory, WriteOffSubcategory, WriteOffItemType } from '@/types';
import { TAX_WRITE_OFF_CATEGORIES, searchItemTypes } from '@/constants/taxCategories';

interface CategoryPickerProps {
  selectedCategory?: WriteOffCategory;
  selectedSubcategory?: WriteOffSubcategory;
  selectedItemType?: WriteOffItemType;
  onSelect: (
    category: WriteOffCategory,
    subcategory: WriteOffSubcategory,
    itemType: WriteOffItemType
  ) => void;
  error?: string;
}

type Step = 'category' | 'subcategory' | 'itemType';

export const CategoryPicker: React.FC<CategoryPickerProps> = ({
  selectedCategory,
  selectedSubcategory,
  selectedItemType,
  onSelect,
  error,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<Step>('category');
  const [tempCategory, setTempCategory] = useState<WriteOffCategory | null>(
    selectedCategory || null
  );
  const [tempSubcategory, setTempSubcategory] = useState<WriteOffSubcategory | null>(
    selectedSubcategory || null
  );
  const [searchQuery, setSearchQuery] = useState('');

  const searchResults = useMemo(() => {
    if (searchQuery.length < 2) return [];
    return searchItemTypes(searchQuery);
  }, [searchQuery]);

  const handleOpen = () => {
    setIsOpen(true);
    setStep('category');
    setTempCategory(selectedCategory || null);
    setTempSubcategory(selectedSubcategory || null);
    setSearchQuery('');
  };

  const handleCategorySelect = (category: WriteOffCategory) => {
    setTempCategory(category);
    setTempSubcategory(null);
    setStep('subcategory');
  };

  const handleSubcategorySelect = (subcategory: WriteOffSubcategory) => {
    setTempSubcategory(subcategory);
    setStep('itemType');
  };

  const handleItemTypeSelect = (itemType: WriteOffItemType) => {
    if (tempCategory && tempSubcategory) {
      onSelect(tempCategory, tempSubcategory, itemType);
      setIsOpen(false);
    }
  };

  const handleSearchSelect = (result: {
    category: WriteOffCategory;
    subcategory: WriteOffSubcategory;
    itemType: WriteOffItemType;
  }) => {
    onSelect(result.category, result.subcategory, result.itemType);
    setIsOpen(false);
  };

  const handleBack = () => {
    if (step === 'itemType') {
      setStep('subcategory');
    } else if (step === 'subcategory') {
      setStep('category');
      setTempCategory(null);
    }
  };

  const getDisplayText = () => {
    if (selectedItemType) {
      return `${selectedCategory?.name} > ${selectedSubcategory?.name} > ${selectedItemType.name}`;
    }
    return 'Select category and item type';
  };

  const renderStepContent = () => {
    // Show search results if query exists
    if (searchQuery.length >= 2) {
      return (
        <FlatList
          data={searchResults}
          keyExtractor={(item) =>
            `${item.category.id}-${item.subcategory.id}-${item.itemType.id}`
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.searchResultItem}
              onPress={() => handleSearchSelect(item)}
            >
              <View style={styles.searchResultContent}>
                <Text style={styles.searchResultItemType}>{item.itemType.name}</Text>
                <Text style={styles.searchResultPath}>
                  {item.category.name} {'>'} {item.subcategory.name}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#718096" />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptySearch}>
              <Ionicons name="search-outline" size={48} color="#cbd5e0" />
              <Text style={styles.emptySearchText}>No items found</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />
      );
    }

    switch (step) {
      case 'category':
        return (
          <FlatList
            data={TAX_WRITE_OFF_CATEGORIES}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.listItem}
                onPress={() => handleCategorySelect(item)}
              >
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{item.name}</Text>
                  <Text style={styles.listItemDescription}>{item.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#718096" />
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.listContent}
          />
        );

      case 'subcategory':
        return (
          <FlatList
            data={tempCategory?.subcategories || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.listItem}
                onPress={() => handleSubcategorySelect(item)}
              >
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{item.name}</Text>
                  <Text style={styles.listItemDescription}>{item.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#718096" />
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.listContent}
          />
        );

      case 'itemType':
        return (
          <FlatList
            data={tempSubcategory?.itemTypes || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.listItem}
                onPress={() => handleItemTypeSelect(item)}
              >
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{item.name}</Text>
                  <Text style={styles.listItemDescription}>{item.description}</Text>
                  <Text style={styles.listItemValue}>
                    Typical value: $
                    {item.defaultConditionValues.good.typical.toFixed(2)}
                  </Text>
                </View>
                <Ionicons name="checkmark-circle-outline" size={20} color="#38a169" />
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.listContent}
          />
        );
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 'category':
        return 'Select Category';
      case 'subcategory':
        return tempCategory?.name || 'Select Subcategory';
      case 'itemType':
        return tempSubcategory?.name || 'Select Item Type';
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Item Category</Text>
      <TouchableOpacity
        style={[styles.selectButton, !!error && styles.selectButtonError]}
        onPress={handleOpen}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.selectText,
            !selectedItemType && styles.placeholderText,
          ]}
          numberOfLines={1}
        >
          {getDisplayText()}
        </Text>
        <Ionicons name="chevron-down" size={20} color="#718096" />
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsOpen(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            {step !== 'category' && searchQuery.length < 2 ? (
              <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} color="#2d3748" />
              </TouchableOpacity>
            ) : (
              <View style={styles.backButtonPlaceholder} />
            )}
            <Text style={styles.modalTitle}>{getStepTitle()}</Text>
            <TouchableOpacity
              onPress={() => setIsOpen(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#2d3748" />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#718096" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search items..."
              placeholderTextColor="#a0aec0"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#718096" />
              </TouchableOpacity>
            )}
          </View>

          {renderStepContent()}
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 8,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  selectButtonError: {
    borderColor: '#c53030',
  },
  selectText: {
    fontSize: 16,
    color: '#2d3748',
    flex: 1,
    marginRight: 8,
  },
  placeholderText: {
    color: '#a0aec0',
  },
  errorText: {
    fontSize: 12,
    color: '#c53030',
    marginTop: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f7fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    padding: 4,
    width: 40,
  },
  backButtonPlaceholder: {
    width: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a365d',
    flex: 1,
    textAlign: 'center',
  },
  closeButton: {
    padding: 4,
    width: 40,
    alignItems: 'flex-end',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#2d3748',
  },
  listContent: {
    padding: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  listItemContent: {
    flex: 1,
    marginRight: 12,
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3748',
  },
  listItemDescription: {
    fontSize: 14,
    color: '#718096',
    marginTop: 4,
  },
  listItemValue: {
    fontSize: 13,
    color: '#38a169',
    marginTop: 4,
    fontWeight: '500',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchResultContent: {
    flex: 1,
    marginRight: 12,
  },
  searchResultItemType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3748',
  },
  searchResultPath: {
    fontSize: 13,
    color: '#718096',
    marginTop: 4,
  },
  emptySearch: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptySearchText: {
    fontSize: 16,
    color: '#718096',
    marginTop: 12,
  },
});

export default CategoryPicker;
