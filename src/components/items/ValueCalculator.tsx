import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ItemCondition, WriteOffItemType } from '@/types';
import { calculateItemValue } from '@/services/valueCalculationService';
import { CONDITION_DESCRIPTIONS } from '@/constants';

interface ValueCalculatorProps {
  categoryId: string;
  subcategoryId: string;
  itemType: WriteOffItemType;
  condition: ItemCondition;
  quantity: number;
  customValue?: number;
  onValueCalculated: (value: number) => void;
}

export const ValueCalculator: React.FC<ValueCalculatorProps> = ({
  categoryId,
  subcategoryId,
  itemType,
  condition,
  quantity,
  customValue,
  onValueCalculated,
}) => {
  const [calculationResult, setCalculationResult] = useState<{
    calculatedValue: number;
    lowEstimate: number;
    highEstimate: number;
    notes: string[];
    requiresAppraisal: boolean;
    irsFormRequired: string;
  } | null>(null);

  useEffect(() => {
    const result = calculateItemValue(
      categoryId,
      subcategoryId,
      itemType.id,
      condition,
      quantity,
      customValue
    );
    setCalculationResult(result);
    onValueCalculated(result.calculatedValue);
  }, [categoryId, subcategoryId, itemType.id, condition, quantity, customValue]);

  if (!calculationResult) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Value Calculation</Text>

      <View style={styles.mainValueContainer}>
        <Text style={styles.mainValueLabel}>Estimated Value</Text>
        <Text style={styles.mainValue}>
          {formatCurrency(calculationResult.calculatedValue)}
        </Text>
        <Text style={styles.rangeText}>
          Range: {formatCurrency(calculationResult.lowEstimate)} -{' '}
          {formatCurrency(calculationResult.highEstimate)}
        </Text>
      </View>

      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Item Type</Text>
          <Text style={styles.detailValue}>{itemType.name}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Condition</Text>
          <View style={styles.conditionContainer}>
            <Text style={styles.detailValue}>
              {condition.charAt(0).toUpperCase() + condition.slice(1)}
            </Text>
            <Text style={styles.conditionDescription}>
              {CONDITION_DESCRIPTIONS[condition]}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Quantity</Text>
          <Text style={styles.detailValue}>{quantity}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>IRS Form Required</Text>
          <Text style={styles.detailValue}>
            {calculationResult.irsFormRequired}
          </Text>
        </View>
      </View>

      {calculationResult.requiresAppraisal && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningTitle}>Appraisal Required</Text>
          <Text style={styles.warningText}>
            Items valued over $5,000 require a qualified appraisal for IRS purposes.
          </Text>
        </View>
      )}

      {calculationResult.notes.length > 0 && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesTitle}>Notes</Text>
          {calculationResult.notes.map((note, index) => (
            <Text key={index} style={styles.noteText}>
              • {note}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a365d',
    marginBottom: 16,
  },
  mainValueContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginBottom: 16,
  },
  mainValueLabel: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 4,
  },
  mainValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#38a169',
  },
  rangeText: {
    fontSize: 13,
    color: '#718096',
    marginTop: 4,
  },
  detailsContainer: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontSize: 14,
    color: '#718096',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d3748',
    textAlign: 'right',
    flex: 1,
  },
  conditionContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  conditionDescription: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
    textAlign: 'right',
  },
  warningContainer: {
    backgroundColor: '#fffbeb',
    borderLeftWidth: 4,
    borderLeftColor: '#d69e2e',
    padding: 12,
    borderRadius: 4,
    marginTop: 16,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#744210',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 13,
    color: '#744210',
    lineHeight: 18,
  },
  notesContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  notesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d3748',
    marginBottom: 8,
  },
  noteText: {
    fontSize: 13,
    color: '#4a5568',
    lineHeight: 20,
    marginBottom: 4,
  },
});

export default ValueCalculator;
