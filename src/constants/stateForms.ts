import { StateWriteOffForm, WriteOffCategory } from '@/types';
import { TAX_WRITE_OFF_CATEGORIES } from './taxCategories';

// State-specific tax write-off forms and rules
// Based on IRS Publication 526 and state-specific charitable contribution guidelines

export interface StateDeductionRules {
  stateCode: string;
  stateName: string;
  followsFederalRules: boolean;
  maxDeductionPercentageOfAGI: number;
  cashContributionLimit: number;
  nonCashContributionLimit: number;
  specialRules: string[];
  requiredForms: string[];
}

export const STATE_DEDUCTION_RULES: StateDeductionRules[] = [
  {
    stateCode: 'AL',
    stateName: 'Alabama',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Schedule A (Form 40)'],
  },
  {
    stateCode: 'AK',
    stateName: 'Alaska',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax'],
    requiredForms: [],
  },
  {
    stateCode: 'AZ',
    stateName: 'Arizona',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Qualifying charitable organization credit available',
      'School tax credit available for donations to schools',
    ],
    requiredForms: ['Schedule A (Form 140)', 'Form 321', 'Form 322'],
  },
  {
    stateCode: 'AR',
    stateName: 'Arkansas',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Schedule A (AR1000)'],
  },
  {
    stateCode: 'CA',
    stateName: 'California',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'College access tax credit for contributions to Cal Grant program',
      'Must use California-specific Schedule CA to adjust federal amounts',
    ],
    requiredForms: ['Schedule CA (540)', 'Form 540'],
  },
  {
    stateCode: 'CO',
    stateName: 'Colorado',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Child care contribution credit available',
      'Conservation easement credit available',
    ],
    requiredForms: ['Form 104', 'Schedule S'],
  },
  {
    stateCode: 'CT',
    stateName: 'Connecticut',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['No itemized deductions allowed - flat rate system'],
    requiredForms: ['Form CT-1040'],
  },
  {
    stateCode: 'DE',
    stateName: 'Delaware',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Schedule A (Form 200-01)'],
  },
  {
    stateCode: 'FL',
    stateName: 'Florida',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax'],
    requiredForms: [],
  },
  {
    stateCode: 'GA',
    stateName: 'Georgia',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Rural hospital tax credit available',
      'Qualified education expense credit available',
    ],
    requiredForms: ['Schedule 1 (Form 500)'],
  },
  {
    stateCode: 'HI',
    stateName: 'Hawaii',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Schedule A (N-11)'],
  },
  {
    stateCode: 'ID',
    stateName: 'Idaho',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form 40', 'Schedule A'],
  },
  {
    stateCode: 'IL',
    stateName: 'Illinois',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['Flat tax state - no itemized deductions'],
    requiredForms: ['Form IL-1040'],
  },
  {
    stateCode: 'IN',
    stateName: 'Indiana',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['Flat tax state - limited deductions available'],
    requiredForms: ['Form IT-40'],
  },
  {
    stateCode: 'IA',
    stateName: 'Iowa',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Endow Iowa tax credit for gifts to qualified community foundations',
    ],
    requiredForms: ['IA 1040', 'Schedule A'],
  },
  {
    stateCode: 'KS',
    stateName: 'Kansas',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['K-40', 'Schedule A'],
  },
  {
    stateCode: 'KY',
    stateName: 'Kentucky',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form 740', 'Schedule A'],
  },
  {
    stateCode: 'LA',
    stateName: 'Louisiana',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['School tuition organization tax credit available'],
    requiredForms: ['IT-540', 'Schedule A'],
  },
  {
    stateCode: 'ME',
    stateName: 'Maine',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form 1040ME', 'Schedule 2'],
  },
  {
    stateCode: 'MD',
    stateName: 'Maryland',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['Preservation and conservation easement tax credit'],
    requiredForms: ['Form 502', 'Schedule A'],
  },
  {
    stateCode: 'MA',
    stateName: 'Massachusetts',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['No charitable deduction - flat tax state'],
    requiredForms: ['Form 1'],
  },
  {
    stateCode: 'MI',
    stateName: 'Michigan',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['Flat tax state - charitable contributions not deductible'],
    requiredForms: ['Form MI-1040'],
  },
  {
    stateCode: 'MN',
    stateName: 'Minnesota',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'K-12 education credit for charitable donations to schools',
    ],
    requiredForms: ['Form M1', 'Schedule M1SA'],
  },
  {
    stateCode: 'MS',
    stateName: 'Mississippi',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form 80-105', 'Schedule A'],
  },
  {
    stateCode: 'MO',
    stateName: 'Missouri',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['Food pantry tax credit available'],
    requiredForms: ['Form MO-1040', 'MO-A'],
  },
  {
    stateCode: 'MT',
    stateName: 'Montana',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Montana Endowment Tax Credit for gifts to qualified endowments',
    ],
    requiredForms: ['Form 2', 'Schedule II'],
  },
  {
    stateCode: 'NE',
    stateName: 'Nebraska',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form 1040N', 'Schedule A'],
  },
  {
    stateCode: 'NV',
    stateName: 'Nevada',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax'],
    requiredForms: [],
  },
  {
    stateCode: 'NH',
    stateName: 'New Hampshire',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No tax on wages - only interest and dividends taxed'],
    requiredForms: [],
  },
  {
    stateCode: 'NJ',
    stateName: 'New Jersey',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['No charitable contribution deduction available'],
    requiredForms: ['Form NJ-1040'],
  },
  {
    stateCode: 'NM',
    stateName: 'New Mexico',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form PIT-1', 'Schedule A'],
  },
  {
    stateCode: 'NY',
    stateName: 'New York',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Must use NY itemized deduction form',
      'Some federal adjustments required',
    ],
    requiredForms: ['IT-201', 'IT-196'],
  },
  {
    stateCode: 'NC',
    stateName: 'North Carolina',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['Uses standard deduction only - no itemized deductions'],
    requiredForms: ['Form D-400'],
  },
  {
    stateCode: 'ND',
    stateName: 'North Dakota',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form ND-1', 'Schedule A'],
  },
  {
    stateCode: 'OH',
    stateName: 'Ohio',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: [
      'No charitable deduction - uses federal AGI with modifications',
    ],
    requiredForms: ['IT 1040'],
  },
  {
    stateCode: 'OK',
    stateName: 'Oklahoma',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form 511', 'Schedule A'],
  },
  {
    stateCode: 'OR',
    stateName: 'Oregon',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Oregon Cultural Trust credit available for charitable contributions',
    ],
    requiredForms: ['Form 40', 'Schedule OR-A'],
  },
  {
    stateCode: 'PA',
    stateName: 'Pennsylvania',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['Flat tax state - no charitable contribution deduction'],
    requiredForms: ['PA-40'],
  },
  {
    stateCode: 'RI',
    stateName: 'Rhode Island',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['Form RI-1040', 'Schedule M'],
  },
  {
    stateCode: 'SC',
    stateName: 'South Carolina',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['SC1040', 'Schedule A'],
  },
  {
    stateCode: 'SD',
    stateName: 'South Dakota',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax'],
    requiredForms: [],
  },
  {
    stateCode: 'TN',
    stateName: 'Tennessee',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax on wages'],
    requiredForms: [],
  },
  {
    stateCode: 'TX',
    stateName: 'Texas',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax'],
    requiredForms: [],
  },
  {
    stateCode: 'UT',
    stateName: 'Utah',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Taxpayer tax credit available - 6% of qualifying contributions',
    ],
    requiredForms: ['TC-40', 'TC-40A'],
  },
  {
    stateCode: 'VT',
    stateName: 'Vermont',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['IN-111', 'Schedule A'],
  },
  {
    stateCode: 'VA',
    stateName: 'Virginia',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [
      'Land preservation tax credit available for conservation easements',
    ],
    requiredForms: ['Form 760', 'Schedule A'],
  },
  {
    stateCode: 'WA',
    stateName: 'Washington',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax'],
    requiredForms: [],
  },
  {
    stateCode: 'WV',
    stateName: 'West Virginia',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['IT-140', 'Schedule A'],
  },
  {
    stateCode: 'WI',
    stateName: 'Wisconsin',
    followsFederalRules: false,
    maxDeductionPercentageOfAGI: 0,
    cashContributionLimit: 0,
    nonCashContributionLimit: 0,
    specialRules: ['Uses standard deduction - itemizing only available over threshold'],
    requiredForms: ['Form 1'],
  },
  {
    stateCode: 'WY',
    stateName: 'Wyoming',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: ['No state income tax'],
    requiredForms: [],
  },
  {
    stateCode: 'DC',
    stateName: 'District of Columbia',
    followsFederalRules: true,
    maxDeductionPercentageOfAGI: 60,
    cashContributionLimit: 0.6,
    nonCashContributionLimit: 0.3,
    specialRules: [],
    requiredForms: ['D-40', 'Schedule A'],
  },
];

// Federal IRS limits and rules
export const FEDERAL_DEDUCTION_RULES = {
  // Cash contributions limit (percentage of AGI)
  cashContributionLimit: 0.6, // 60% of AGI
  // Non-cash property contributions limit
  nonCashPropertyLimit: 0.3, // 30% of AGI
  // Capital gain property limit
  capitalGainPropertyLimit: 0.2, // 20% of AGI
  // Qualified appraisal threshold
  qualifiedAppraisalThreshold: 5000, // Items over $5,000 require qualified appraisal
  // Form 8283 threshold (non-cash over $500)
  form8283Threshold: 500,
  // Form 8283 Section B threshold (non-cash over $5,000)
  form8283SectionBThreshold: 5000,
  // Carryforward period
  carryforwardYears: 5,
};

// Helper to get state rules
export const getStateRules = (stateCode: string): StateDeductionRules | undefined =>
  STATE_DEDUCTION_RULES.find((state) => state.stateCode === stateCode);

// Helper to check if state allows charitable deductions
export const stateAllowsDeductions = (stateCode: string): boolean => {
  const rules = getStateRules(stateCode);
  return rules?.followsFederalRules ?? false;
};

// Get all states that don't allow deductions (for warning users)
export const getStatesWithoutDeductions = (): StateDeductionRules[] =>
  STATE_DEDUCTION_RULES.filter((state) => !state.followsFederalRules);

// Get states with no income tax
export const getNoIncomeTaxStates = (): StateDeductionRules[] =>
  STATE_DEDUCTION_RULES.filter((state) =>
    state.specialRules.some((rule) =>
      rule.toLowerCase().includes('no state income tax')
    )
  );
