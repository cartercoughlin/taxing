import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/common';
import { useWriteOffItems } from '@/hooks/useWriteOffItems';
import { useAuth } from '@/hooks/useAuth';
import { useFamily } from '@/hooks/useFamily';
import { TAX_WRITE_OFF_CATEGORIES } from '@/constants/taxCategories';
import { TAX_YEARS } from '@/constants';

const { width } = Dimensions.get('window');

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { totalValue, items, selectedTaxYear, setTaxYear, valueByCategory } =
    useWriteOffItems();
  const { currentFamily } = useFamily();

  const recentItems = useMemo(() => {
    return [...items]
      .filter((item) => item.taxYear === selectedTaxYear)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [items, selectedTaxYear]);

  const categoryBreakdown = useMemo(() => {
    return TAX_WRITE_OFF_CATEGORIES.map((category) => ({
      id: category.id,
      name: category.name,
      value: valueByCategory[category.id] || 0,
      itemCount: items.filter(
        (item) => item.taxYear === selectedTaxYear && item.category.id === category.id
      ).length,
    })).filter((cat) => cat.value > 0);
  }, [valueByCategory, items, selectedTaxYear]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleAddItem = () => {
    navigation.navigate('AddItem');
  };

  const handleViewAllItems = () => {
    navigation.navigate('Items');
  };

  const handleExport = () => {
    navigation.navigate('Export');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Hello, {user?.firstName || 'there'}
            </Text>
            <Text style={styles.subGreeting}>
              {currentFamily ? currentFamily.name : 'Personal Account'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person-circle-outline" size={32} color="#1a365d" />
          </TouchableOpacity>
        </View>

        {/* Tax Year Selector */}
        <View style={styles.yearSelector}>
          <Text style={styles.yearLabel}>Tax Year</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.yearOptions}
          >
            {TAX_YEARS.map((year) => (
              <TouchableOpacity
                key={year}
                style={[
                  styles.yearOption,
                  year === selectedTaxYear && styles.yearOptionActive,
                ]}
                onPress={() => setTaxYear(year)}
              >
                <Text
                  style={[
                    styles.yearOptionText,
                    year === selectedTaxYear && styles.yearOptionTextActive,
                  ]}
                >
                  {year}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Total Value Card */}
        <Card style={styles.totalValueCard} elevated>
          <View style={styles.totalValueContent}>
            <Text style={styles.totalValueLabel}>
              Total Write-Off Value ({selectedTaxYear})
            </Text>
            <Text style={styles.totalValueAmount}>{formatCurrency(totalValue)}</Text>
            <Text style={styles.totalValueItems}>
              {items.filter((i) => i.taxYear === selectedTaxYear).length} items donated
            </Text>
          </View>
          <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
            <Ionicons name="download-outline" size={20} color="#ffffff" />
            <Text style={styles.exportButtonText}>Export</Text>
          </TouchableOpacity>
        </Card>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickAction} onPress={handleAddItem}>
            <View style={styles.quickActionIcon}>
              <Ionicons name="add-circle" size={28} color="#38a169" />
            </View>
            <Text style={styles.quickActionText}>Add Item</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('ScanReceipt')}
          >
            <View style={styles.quickActionIcon}>
              <Ionicons name="camera" size={28} color="#3182ce" />
            </View>
            <Text style={styles.quickActionText}>Scan Receipt</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Family')}
          >
            <View style={styles.quickActionIcon}>
              <Ionicons name="people" size={28} color="#805ad5" />
            </View>
            <Text style={styles.quickActionText}>Family</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Integrations')}
          >
            <View style={styles.quickActionIcon}>
              <Ionicons name="link" size={28} color="#d69e2e" />
            </View>
            <Text style={styles.quickActionText}>Connect</Text>
          </TouchableOpacity>
        </View>

        {/* Category Breakdown */}
        {categoryBreakdown.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>By Category</Text>
            <View style={styles.categoryList}>
              {categoryBreakdown.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryItem}
                  onPress={() =>
                    navigation.navigate('Items', { categoryId: category.id })
                  }
                >
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{category.name}</Text>
                    <Text style={styles.categoryItemCount}>
                      {category.itemCount} item{category.itemCount !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  <Text style={styles.categoryValue}>
                    {formatCurrency(category.value)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Recent Items */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Items</Text>
            <TouchableOpacity onPress={handleViewAllItems}>
              <Text style={styles.viewAllLink}>View All</Text>
            </TouchableOpacity>
          </View>

          {recentItems.length > 0 ? (
            <View style={styles.recentList}>
              {recentItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.recentItem}
                  onPress={() =>
                    navigation.navigate('ItemDetail', { itemId: item.id })
                  }
                >
                  <View style={styles.recentItemInfo}>
                    <Text style={styles.recentItemName} numberOfLines={1}>
                      {item.itemType.name}
                    </Text>
                    <Text style={styles.recentItemCategory}>
                      {item.category.name}
                    </Text>
                  </View>
                  <Text style={styles.recentItemValue}>
                    {formatCurrency(item.calculatedValue)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="document-outline" size={48} color="#cbd5e0" />
              <Text style={styles.emptyStateText}>No items yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Add your first donation to start tracking
              </Text>
              <TouchableOpacity
                style={styles.emptyStateButton}
                onPress={handleAddItem}
              >
                <Text style={styles.emptyStateButtonText}>Add First Item</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={handleAddItem}>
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
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a365d',
  },
  subGreeting: {
    fontSize: 14,
    color: '#718096',
    marginTop: 4,
  },
  profileButton: {
    padding: 4,
  },
  yearSelector: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  yearLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4a5568',
    marginBottom: 8,
  },
  yearOptions: {
    gap: 8,
  },
  yearOption: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  yearOptionActive: {
    backgroundColor: '#1a365d',
    borderColor: '#1a365d',
  },
  yearOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4a5568',
  },
  yearOptionTextActive: {
    color: '#ffffff',
  },
  totalValueCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#1a365d',
    padding: 24,
  },
  totalValueContent: {
    marginBottom: 16,
  },
  totalValueLabel: {
    fontSize: 14,
    color: '#a0aec0',
    marginBottom: 8,
  },
  totalValueAmount: {
    fontSize: 40,
    fontWeight: '800',
    color: '#ffffff',
  },
  totalValueItems: {
    fontSize: 14,
    color: '#a0aec0',
    marginTop: 8,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 8,
  },
  exportButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  quickAction: {
    alignItems: 'center',
    width: (width - 80) / 4,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionText: {
    fontSize: 12,
    color: '#4a5568',
    fontWeight: '500',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a365d',
  },
  viewAllLink: {
    fontSize: 14,
    color: '#2b6cb0',
    fontWeight: '500',
  },
  categoryList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3748',
  },
  categoryItemCount: {
    fontSize: 13,
    color: '#718096',
    marginTop: 2,
  },
  categoryValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#38a169',
  },
  recentList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  recentItemInfo: {
    flex: 1,
    marginRight: 16,
  },
  recentItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2d3748',
  },
  recentItemCategory: {
    fontSize: 13,
    color: '#718096',
    marginTop: 2,
  },
  recentItemValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#38a169',
  },
  emptyState: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4a5568',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#718096',
    marginTop: 4,
    textAlign: 'center',
  },
  emptyStateButton: {
    marginTop: 16,
    backgroundColor: '#1a365d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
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

export default DashboardScreen;
