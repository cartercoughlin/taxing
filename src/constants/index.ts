export * from './taxCategories';
export * from './stateForms';

// App-wide constants
export const APP_CONFIG = {
  APP_NAME: 'Tax Write-Off Tracker',
  VERSION: '1.0.0',
  SUPPORT_EMAIL: 'support@taxwriteoff.app',
  PRIVACY_URL: 'https://taxwriteoff.app/privacy',
  TERMS_URL: 'https://taxwriteoff.app/terms',
};

// Current tax year (adjustable for planning)
export const getCurrentTaxYear = (): number => {
  const now = new Date();
  // If before April 15, default to previous year
  if (now.getMonth() < 3 || (now.getMonth() === 3 && now.getDate() < 15)) {
    return now.getFullYear() - 1;
  }
  return now.getFullYear();
};

export const TAX_YEARS = [2024, 2023, 2022, 2021, 2020];

// Family role permissions mapping
export const ROLE_PERMISSIONS = {
  admin: {
    canAddItems: true,
    canEditItems: true,
    canDeleteItems: true,
    canInviteMembers: true,
    canManageSettings: true,
    canViewAllItems: true,
    canExportData: true,
  },
  member: {
    canAddItems: true,
    canEditItems: true,
    canDeleteItems: false,
    canInviteMembers: false,
    canManageSettings: false,
    canViewAllItems: true,
    canExportData: true,
  },
  viewer: {
    canAddItems: false,
    canEditItems: false,
    canDeleteItems: false,
    canInviteMembers: false,
    canManageSettings: false,
    canViewAllItems: true,
    canExportData: false,
  },
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
  },
  USER: {
    PROFILE: '/user/profile',
    UPDATE_PROFILE: '/user/profile',
    CHANGE_PASSWORD: '/user/change-password',
    DELETE_ACCOUNT: '/user/delete',
  },
  FAMILY: {
    LIST: '/family',
    CREATE: '/family',
    GET: '/family/:id',
    UPDATE: '/family/:id',
    DELETE: '/family/:id',
    MEMBERS: '/family/:id/members',
    INVITE: '/family/:id/invite',
    ACCEPT_INVITE: '/family/invite/:token/accept',
    DECLINE_INVITE: '/family/invite/:token/decline',
    REMOVE_MEMBER: '/family/:id/members/:memberId',
    UPDATE_MEMBER_ROLE: '/family/:id/members/:memberId/role',
  },
  ITEMS: {
    LIST: '/items',
    CREATE: '/items',
    GET: '/items/:id',
    UPDATE: '/items/:id',
    DELETE: '/items/:id',
    BULK_CREATE: '/items/bulk',
    SEARCH: '/items/search',
  },
  DOCUMENTS: {
    UPLOAD: '/documents/upload',
    DELETE: '/documents/:id',
    GET: '/documents/:id',
  },
  SUMMARY: {
    GET: '/summary/:taxYear',
    EXPORT: '/summary/:taxYear/export',
  },
  INTEGRATIONS: {
    LIST: '/integrations',
    CONNECT: '/integrations/:provider/connect',
    DISCONNECT: '/integrations/:provider/disconnect',
    SYNC: '/integrations/:provider/sync',
  },
  RECIPIENTS: {
    SEARCH: '/recipients/search',
    VERIFY: '/recipients/:ein/verify',
  },
};

// Supported export formats
export const EXPORT_FORMATS = [
  { id: 'pdf', name: 'PDF Report', description: 'Comprehensive PDF summary' },
  { id: 'csv', name: 'CSV', description: 'Spreadsheet-compatible format' },
  { id: 'json', name: 'JSON', description: 'Developer-friendly format' },
  { id: 'turbotax', name: 'TurboTax', description: 'Import directly to TurboTax' },
  { id: 'hrblock', name: 'H&R Block', description: 'Import directly to H&R Block' },
  { id: 'taxact', name: 'TaxAct', description: 'Import directly to TaxAct' },
  { id: 'irs_form_8283', name: 'IRS Form 8283', description: 'Noncash Charitable Contributions form' },
];

// Condition descriptions
export const CONDITION_DESCRIPTIONS = {
  excellent: 'Like new, minimal wear, fully functional',
  good: 'Shows some wear but well-maintained and functional',
  fair: 'Noticeable wear, may have minor defects but still usable',
  poor: 'Heavy wear, may need repairs, basic functionality',
};

// Valuation method descriptions
export const VALUATION_METHOD_DESCRIPTIONS = {
  thrift_store_value: 'Based on typical thrift store selling prices',
  fair_market_value: 'Price a willing buyer would pay a willing seller',
  irs_publication_561: 'Using IRS Publication 561 guidelines',
  qualified_appraisal: 'Professional appraisal by qualified appraiser',
  comparable_sales: 'Based on recent sales of similar items',
};
