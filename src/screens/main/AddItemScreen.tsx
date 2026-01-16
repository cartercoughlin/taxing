import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Select, Card } from '@/components/common';
import { CategoryPicker, ValueCalculator } from '@/components/items';
import { useWriteOffItems } from '@/hooks/useWriteOffItems';
import {
  WriteOffCategory,
  WriteOffSubcategory,
  WriteOffItemType,
  ItemCondition,
  DonationRecipient,
} from '@/types';
import { CONDITION_DESCRIPTIONS } from '@/constants';

const CONDITION_OPTIONS = [
  { value: 'excellent', label: 'Excellent', description: CONDITION_DESCRIPTIONS.excellent },
  { value: 'good', label: 'Good', description: CONDITION_DESCRIPTIONS.good },
  { value: 'fair', label: 'Fair', description: CONDITION_DESCRIPTIONS.fair },
  { value: 'poor', label: 'Poor', description: CONDITION_DESCRIPTIONS.poor },
];

export const AddItemScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { addItem, selectedTaxYear } = useWriteOffItems();

  const [selectedCategory, setSelectedCategory] = useState<WriteOffCategory | undefined>();
  const [selectedSubcategory, setSelectedSubcategory] = useState<WriteOffSubcategory | undefined>();
  const [selectedItemType, setSelectedItemType] = useState<WriteOffItemType | undefined>();
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState<ItemCondition>('good');
  const [quantity, setQuantity] = useState('1');
  const [dateDonated, setDateDonated] = useState(new Date().toISOString().split('T')[0]);
  const [recipientName, setRecipientName] = useState('');
  const [recipientEin, setRecipientEin] = useState('');
  const [notes, setNotes] = useState('');
  const [calculatedValue, setCalculatedValue] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleCategorySelect = (
    category: WriteOffCategory,
    subcategory: WriteOffSubcategory,
    itemType: WriteOffItemType
  ) => {
    setSelectedCategory(category);
    setSelectedSubcategory(subcategory);
    setSelectedItemType(itemType);
    setDescription(itemType.name);
    if (errors.category) {
      setErrors({ ...errors, category: '' });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedItemType) {
      newErrors.category = 'Please select an item category';
    }
    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!quantity || parseInt(quantity) < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }
    if (!dateDonated) {
      newErrors.dateDonated = 'Donation date is required';
    }
    if (!recipientName.trim()) {
      newErrors.recipientName = 'Organization name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const recipient: DonationRecipient = {
        id: recipientEin || 'temp-' + Date.now(),
        name: recipientName,
        ein: recipientEin || '',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: 'USA',
        },
        isVerified501c3: !!recipientEin,
        category: 'charitable',
      };

      addItem({
        categoryId: selectedCategory!.id,
        subcategoryId: selectedSubcategory!.id,
        itemTypeId: selectedItemType!.id,
        description,
        condition,
        quantity: parseInt(quantity),
        dateDonated,
        recipientOrganization: recipient,
        notes: notes || undefined,
      });

      Alert.alert(
        'Success',
        'Item added successfully!',
        [
          {
            text: 'Add Another',
            onPress: () => {
              setSelectedCategory(undefined);
              setSelectedSubcategory(undefined);
              setSelectedItemType(undefined);
              setDescription('');
              setCondition('good');
              setQuantity('1');
              setNotes('');
              setCalculatedValue(0);
            },
          },
          {
            text: 'Done',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to add item. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>Add Donation Item</Text>
            <Text style={styles.subtitle}>Tax Year {selectedTaxYear}</Text>
          </View>

          <CategoryPicker
            selectedCategory={selectedCategory}
            selectedSubcategory={selectedSubcategory}
            selectedItemType={selectedItemType}
            onSelect={handleCategorySelect}
            error={errors.category}
          />

          <Input
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the item"
            multiline
            numberOfLines={2}
            error={errors.description}
          />

          <Select
            label="Condition"
            value={condition}
            options={CONDITION_OPTIONS}
            onValueChange={(value) => setCondition(value as ItemCondition)}
          />

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Input
                label="Quantity"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                error={errors.quantity}
              />
            </View>
            <View style={styles.halfField}>
              <Input
                label="Date Donated"
                value={dateDonated}
                onChangeText={setDateDonated}
                placeholder="YYYY-MM-DD"
                error={errors.dateDonated}
              />
            </View>
          </View>

          {selectedItemType && selectedCategory && selectedSubcategory && (
            <ValueCalculator
              categoryId={selectedCategory.id}
              subcategoryId={selectedSubcategory.id}
              itemType={selectedItemType}
              condition={condition}
              quantity={parseInt(quantity) || 1}
              onValueCalculated={setCalculatedValue}
            />
          )}

          <Card title="Donation Recipient" style={styles.recipientCard}>
            <Input
              label="Organization Name"
              value={recipientName}
              onChangeText={setRecipientName}
              placeholder="e.g., Goodwill, Salvation Army"
              error={errors.recipientName}
            />
            <Input
              label="EIN (Optional)"
              value={recipientEin}
              onChangeText={setRecipientEin}
              placeholder="XX-XXXXXXX"
              keyboardType="numeric"
            />
            <View style={styles.einNote}>
              <Ionicons name="information-circle-outline" size={16} color="#718096" />
              <Text style={styles.einNoteText}>
                EIN helps verify the organization is a qualified 501(c)(3)
              </Text>
            </View>
          </Card>

          <Input
            label="Notes (Optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Any additional details..."
            multiline
            numberOfLines={3}
          />

          <View style={styles.buttonContainer}>
            <Button
              title="Cancel"
              onPress={() => navigation.goBack()}
              variant="outline"
              style={styles.cancelButton}
            />
            <Button
              title="Add Item"
              onPress={handleSubmit}
              loading={isSubmitting}
              disabled={!selectedItemType}
              style={styles.submitButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7fafc',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a365d',
  },
  subtitle: {
    fontSize: 14,
    color: '#718096',
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  recipientCard: {
    marginBottom: 16,
  },
  einNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  einNoteText: {
    fontSize: 12,
    color: '#718096',
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});

export default AddItemScreen;
