// User and Authentication Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
  profileImageUrl?: string;
  phoneNumber?: string;
  address?: Address;
  taxFilingStatus?: TaxFilingStatus;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export type TaxFilingStatus =
  | 'single'
  | 'married_filing_jointly'
  | 'married_filing_separately'
  | 'head_of_household'
  | 'qualifying_widow';

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Family/Household Types
export interface Family {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  members: FamilyMember[];
  invitations: FamilyInvitation[];
  settings: FamilySettings;
}

export interface FamilyMember {
  id: string;

  userId: string;
  familyId: string;
  role: FamilyRole;
  joinedAt: string;
  user: User;
  permissions: FamilyPermissions;
}

export type FamilyRole = 'admin' | 'member' | 'viewer';

export interface FamilyPermissions {
  canAddItems: boolean;
  canEditItems: boolean;
  canDeleteItems: boolean;
  canInviteMembers: boolean;
  canManageSettings: boolean;
  canViewAllItems: boolean;
  canExportData: boolean;
}

export interface FamilyInvitation {
  id: string;
  familyId: string;
  email: string;
  role: FamilyRole;
  status: InvitationStatus;
  invitedBy: string;
  invitedAt: string;
  expiresAt: string;
  token: string;
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export interface FamilySettings {
  allowMemberItemVisibility: boolean;
  requireApprovalForItems: boolean;
  defaultNewMemberRole: FamilyRole;
  notificationPreferences: NotificationPreferences;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  itemAddedNotification: boolean;
  invitationNotification: boolean;
  weeklyDigest: boolean;
}

// Tax Write-Off Types
export interface WriteOffItem {
  id: string;
  userId: string;
  familyId?: string;
  taxYear: number;
  category: WriteOffCategory;
  subcategory: WriteOffSubcategory;
  itemType: WriteOffItemType;
  description: string;
  condition: ItemCondition;
  quantity: number;
  fairMarketValue: number;
  calculatedValue: number;
  valuationMethod: ValuationMethod;
  dateAcquired?: string;
  dateDonated: string;
  recipientOrganization: DonationRecipient;
  documents: Document[];
  status: ItemStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface WriteOffCategory {
  id: string;
  name: string;
  description: string;
  irsFormReference: string;
  subcategories: WriteOffSubcategory[];
}

export interface WriteOffSubcategory {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  itemTypes: WriteOffItemType[];
}

export interface WriteOffItemType {
  id: string;
  subcategoryId: string;
  name: string;
  description: string;
  defaultConditionValues: ConditionValueMap;
  keywords: string[];
}

export interface ConditionValueMap {
  excellent: ValueRange;
  good: ValueRange;
  fair: ValueRange;
  poor: ValueRange;
}

export interface ValueRange {
  low: number;
  high: number;
  typical: number;
}

export type ItemCondition = 'excellent' | 'good' | 'fair' | 'poor';

export type ValuationMethod =
  | 'thrift_store_value'
  | 'fair_market_value'
  | 'irs_publication_561'
  | 'qualified_appraisal'
  | 'comparable_sales';

export type ItemStatus = 'draft' | 'pending_review' | 'approved' | 'rejected';

// Document Types
export interface Document {
  id: string;
  itemId: string;
  type: DocumentType;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  uploadedBy: string;
}

export type DocumentType =
  | 'receipt'
  | 'photo'
  | 'appraisal'
  | 'donation_acknowledgment'
  | 'irs_form'
  | 'other';

// Donation Recipient Types
export interface DonationRecipient {
  id: string;
  name: string;
  ein: string; // Employer Identification Number
  address: Address;
  isVerified501c3: boolean;
  category: NonProfitCategory;
}

export type NonProfitCategory =
  | 'religious'
  | 'educational'
  | 'charitable'
  | 'scientific'
  | 'literary'
  | 'public_safety'
  | 'amateur_sports'
  | 'prevention_of_cruelty';

// Tax Summary Types
export interface TaxYearSummary {
  taxYear: number;
  userId: string;
  familyId?: string;
  totalItems: number;
  totalValue: number;
  valueByCategory: CategoryValueSummary[];
  valueByMonth: MonthlyValueSummary[];
  status: SummaryStatus;
  lastUpdated: string;
  exportedFormats: ExportRecord[];
}

export interface CategoryValueSummary {
  categoryId: string;
  categoryName: string;
  itemCount: number;
  totalValue: number;
  percentage: number;
}

export interface MonthlyValueSummary {
  month: number;
  year: number;
  itemCount: number;
  totalValue: number;
}

export type SummaryStatus = 'in_progress' | 'ready_for_export' | 'exported' | 'filed';

export interface ExportRecord {
  id: string;
  format: ExportFormat;
  exportedAt: string;
  exportedBy: string;
  fileUrl?: string;
}

export type ExportFormat =
  | 'pdf'
  | 'csv'
  | 'json'
  | 'turbotax'
  | 'hrblock'
  | 'taxact'
  | 'irs_form_8283';

// API Integration Types
export interface TaxSoftwareIntegration {
  id: string;
  userId: string;
  provider: TaxSoftwareProvider;
  isConnected: boolean;
  connectedAt?: string;
  lastSyncAt?: string;
  syncStatus: SyncStatus;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
}

export type TaxSoftwareProvider =
  | 'turbotax'
  | 'hrblock'
  | 'taxact'
  | 'taxslayer'
  | 'freetaxusa'
  | 'custom_api';

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

// State-Specific Tax Forms
export interface StateWriteOffForm {
  stateCode: string;
  stateName: string;
  formNumber: string;
  formName: string;
  taxYear: number;
  categories: WriteOffCategory[];
  specialRules: StateSpecialRule[];
  maxDeductionLimit?: number;
  percentageLimit?: number;
}

export interface StateSpecialRule {
  id: string;
  description: string;
  applicableCategories: string[];
  rule: string;
  effectiveDate: string;
  expirationDate?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ApiMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string>;
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  hasMore?: boolean;
}

// Filter and Search Types
export interface WriteOffFilters {
  taxYear?: number;
  categoryId?: string;
  subcategoryId?: string;
  status?: ItemStatus;
  condition?: ItemCondition;
  dateFrom?: string;
  dateTo?: string;
  minValue?: number;
  maxValue?: number;
  searchQuery?: string;
}

export interface SortOptions {
  field: 'dateDonated' | 'calculatedValue' | 'createdAt' | 'category';
  direction: 'asc' | 'desc';
}
