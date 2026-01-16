import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WriteOffItem } from '@/types';
import { CONDITION_DESCRIPTIONS } from '@/constants';

interface ItemCardProps {
  item: WriteOffItem;
  onPress: () => void;
  onDelete?: () => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onPress, onDelete }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#38a169';
      case 'pending_review':
        return '#d69e2e';
      case 'rejected':
        return '#c53030';
      default:
        return '#718096';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'excellent':
        return '#38a169';
      case 'good':
        return '#3182ce';
      case 'fair':
        return '#d69e2e';
      case 'poor':
        return '#c53030';
      default:
        return '#718096';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category.name}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(item.status)}20` },
          ]}
        >
          <View
            style={[
              styles.statusDot,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          />
          <Text
            style={[styles.statusText, { color: getStatusColor(item.status) }]}
          >
            {item.status.replace('_', ' ')}
          </Text>
        </View>
      </View>

      <Text style={styles.itemType}>{item.itemType.name}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color="#718096" />
          <Text style={styles.detailText}>{formatDate(item.dateDonated)}</Text>
        </View>
        <View style={styles.detailRow}>
          <View
            style={[
              styles.conditionDot,
              { backgroundColor: getConditionColor(item.condition) },
            ]}
          />
          <Text style={styles.detailText}>
            {item.condition.charAt(0).toUpperCase() + item.condition.slice(1)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="layers-outline" size={16} color="#718096" />
          <Text style={styles.detailText}>Qty: {item.quantity}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={styles.recipientLabel}>Donated to:</Text>
          <Text style={styles.recipientName} numberOfLines={1}>
            {item.recipientOrganization.name}
          </Text>
        </View>
        <View style={styles.valueContainer}>
          <Text style={styles.valueLabel}>Value</Text>
          <Text style={styles.valueAmount}>
            {formatCurrency(item.calculatedValue)}
          </Text>
        </View>
      </View>

      {item.documents.length > 0 && (
        <View style={styles.documentsIndicator}>
          <Ionicons name="document-attach" size={14} color="#718096" />
          <Text style={styles.documentsText}>
            {item.documents.length} document{item.documents.length > 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Ionicons name="trash-outline" size={18} color="#c53030" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: '#ebf8ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 12,
    color: '#2b6cb0',
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  itemType: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a365d',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#4a5568',
    marginBottom: 12,
    lineHeight: 20,
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#718096',
  },
  conditionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  recipientLabel: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 2,
  },
  recipientName: {
    fontSize: 14,
    color: '#2d3748',
    fontWeight: '500',
    maxWidth: 180,
  },
  valueContainer: {
    alignItems: 'flex-end',
  },
  valueLabel: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 2,
  },
  valueAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#38a169',
  },
  documentsIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 4,
  },
  documentsText: {
    fontSize: 12,
    color: '#718096',
  },
  deleteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
});

export default ItemCard;
