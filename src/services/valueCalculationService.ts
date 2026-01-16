import {
  ItemCondition,
  ValuationMethod,
  WriteOffItemType,
  ValueRange,
  ConditionValueMap,
} from '@/types';
import {
  getItemTypeById,
  getAllItemTypes,
  searchItemTypes,
} from '@/constants/taxCategories';
import { FEDERAL_DEDUCTION_RULES, getStateRules } from '@/constants/stateForms';

export interface ValueCalculationResult {
  calculatedValue: number;
  lowEstimate: number;
  highEstimate: number;
  valuationMethod: ValuationMethod;
  notes: string[];
  requiresAppraisal: boolean;
  irsFormRequired: string;
}

export interface DeductionLimitResult {
  maxDeduction: number;
  appliedLimit: 'cash' | 'non_cash' | 'capital_gain' | 'none';
  limitPercentage: number;
  carryforwardAmount: number;
  notes: string[];
}

/**
 * Calculate the fair market value of a donated item
 * Based on IRS Publication 561 guidelines
 */
export const calculateItemValue = (
  categoryId: string,
  subcategoryId: string,
  itemTypeId: string,
  condition: ItemCondition,
  quantity: number = 1,
  customValue?: number
): ValueCalculationResult => {
  const itemType = getItemTypeById(categoryId, subcategoryId, itemTypeId);
  const notes: string[] = [];
  let requiresAppraisal = false;
  let irsFormRequired = 'Schedule A';

  if (!itemType) {
    return {
      calculatedValue: customValue || 0,
      lowEstimate: 0,
      highEstimate: 0,
      valuationMethod: 'fair_market_value',
      notes: ['Item type not found in database. Using custom value.'],
      requiresAppraisal: false,
      irsFormRequired: 'Schedule A',
    };
  }

  const conditionValues = itemType.defaultConditionValues[condition];
  const baseValue = customValue || conditionValues.typical;
  const totalValue = baseValue * quantity;
  const lowEstimate = conditionValues.low * quantity;
  const highEstimate = conditionValues.high * quantity;

  // Determine IRS form requirements
  if (totalValue > FEDERAL_DEDUCTION_RULES.form8283SectionBThreshold) {
    irsFormRequired = 'Form 8283 Section B';
    requiresAppraisal = true;
    notes.push(
      `Items valued over $${FEDERAL_DEDUCTION_RULES.form8283SectionBThreshold} require a qualified appraisal.`
    );
  } else if (totalValue > FEDERAL_DEDUCTION_RULES.form8283Threshold) {
    irsFormRequired = 'Form 8283 Section A';
    notes.push(
      `Non-cash donations over $${FEDERAL_DEDUCTION_RULES.form8283Threshold} require Form 8283.`
    );
  }

  // Add condition-specific notes
  switch (condition) {
    case 'excellent':
      notes.push('Item is in like-new condition with minimal wear.');
      break;
    case 'good':
      notes.push('Item shows normal wear but is in good working condition.');
      break;
    case 'fair':
      notes.push('Item has noticeable wear but remains functional.');
      break;
    case 'poor':
      notes.push('Item has significant wear. Consider if donation is worthwhile.');
      break;
  }

  return {
    calculatedValue: totalValue,
    lowEstimate,
    highEstimate,
    valuationMethod: 'thrift_store_value',
    notes,
    requiresAppraisal,
    irsFormRequired,
  };
};

/**
 * Calculate deduction limits based on AGI and contribution type
 */
export const calculateDeductionLimits = (
  totalNonCashContributions: number,
  totalCashContributions: number,
  adjustedGrossIncome: number,
  stateCode?: string
): DeductionLimitResult => {
  const notes: string[] = [];

  // Federal limits
  const maxCashDeduction = adjustedGrossIncome * FEDERAL_DEDUCTION_RULES.cashContributionLimit;
  const maxNonCashDeduction = adjustedGrossIncome * FEDERAL_DEDUCTION_RULES.nonCashPropertyLimit;

  // Calculate actual deduction
  const actualCashDeduction = Math.min(totalCashContributions, maxCashDeduction);
  const actualNonCashDeduction = Math.min(totalNonCashContributions, maxNonCashDeduction);

  // Calculate carryforward
  const cashCarryforward = Math.max(0, totalCashContributions - maxCashDeduction);
  const nonCashCarryforward = Math.max(0, totalNonCashContributions - maxNonCashDeduction);
  const totalCarryforward = cashCarryforward + nonCashCarryforward;

  // Determine which limit applies
  let appliedLimit: 'cash' | 'non_cash' | 'capital_gain' | 'none' = 'none';
  if (totalCashContributions > maxCashDeduction) {
    appliedLimit = 'cash';
    notes.push(
      `Cash contributions exceed ${FEDERAL_DEDUCTION_RULES.cashContributionLimit * 100}% AGI limit.`
    );
  }
  if (totalNonCashContributions > maxNonCashDeduction) {
    appliedLimit = 'non_cash';
    notes.push(
      `Non-cash contributions exceed ${FEDERAL_DEDUCTION_RULES.nonCashPropertyLimit * 100}% AGI limit.`
    );
  }

  // Check state-specific rules
  if (stateCode) {
    const stateRules = getStateRules(stateCode);
    if (stateRules && !stateRules.followsFederalRules) {
      notes.push(
        `${stateRules.stateName} does not follow federal charitable deduction rules. ${stateRules.specialRules.join(' ')}`
      );
    }
  }

  // Add carryforward note if applicable
  if (totalCarryforward > 0) {
    notes.push(
      `$${totalCarryforward.toFixed(2)} can be carried forward for up to ${FEDERAL_DEDUCTION_RULES.carryforwardYears} years.`
    );
  }

  return {
    maxDeduction: actualCashDeduction + actualNonCashDeduction,
    appliedLimit,
    limitPercentage:
      appliedLimit === 'cash'
        ? FEDERAL_DEDUCTION_RULES.cashContributionLimit
        : appliedLimit === 'non_cash'
        ? FEDERAL_DEDUCTION_RULES.nonCashPropertyLimit
        : 1,
    carryforwardAmount: totalCarryforward,
    notes,
  };
};

/**
 * Get value range for an item type and condition
 */
export const getValueRange = (
  categoryId: string,
  subcategoryId: string,
  itemTypeId: string,
  condition: ItemCondition
): ValueRange | null => {
  const itemType = getItemTypeById(categoryId, subcategoryId, itemTypeId);
  if (!itemType) return null;
  return itemType.defaultConditionValues[condition];
};

/**
 * Search for item types by keyword
 */
export const findItemTypesByKeyword = (keyword: string) => {
  return searchItemTypes(keyword);
};

/**
 * Get all available item types flattened
 */
export const getAllAvailableItemTypes = () => {
  return getAllItemTypes();
};

/**
 * Calculate total value for a tax year
 */
export const calculateTaxYearTotal = (
  items: Array<{ calculatedValue: number; taxYear: number }>,
  taxYear: number
): number => {
  return items
    .filter((item) => item.taxYear === taxYear)
    .reduce((sum, item) => sum + item.calculatedValue, 0);
};

/**
 * Validate if value is reasonable for item type
 */
export const validateItemValue = (
  categoryId: string,
  subcategoryId: string,
  itemTypeId: string,
  condition: ItemCondition,
  proposedValue: number
): { isValid: boolean; warning?: string } => {
  const range = getValueRange(categoryId, subcategoryId, itemTypeId, condition);

  if (!range) {
    return { isValid: true, warning: 'Unable to validate - item type not found' };
  }

  const tolerance = 0.5; // 50% tolerance
  const adjustedLow = range.low * (1 - tolerance);
  const adjustedHigh = range.high * (1 + tolerance);

  if (proposedValue < adjustedLow) {
    return {
      isValid: true,
      warning: `Value seems low. Typical range: $${range.low.toFixed(2)} - $${range.high.toFixed(2)}`,
    };
  }

  if (proposedValue > adjustedHigh) {
    return {
      isValid: true,
      warning: `Value seems high. Typical range: $${range.low.toFixed(2)} - $${range.high.toFixed(2)}. Consider getting an appraisal.`,
    };
  }

  return { isValid: true };
};

export default {
  calculateItemValue,
  calculateDeductionLimits,
  getValueRange,
  findItemTypesByKeyword,
  getAllAvailableItemTypes,
  calculateTaxYearTotal,
  validateItemValue,
};
