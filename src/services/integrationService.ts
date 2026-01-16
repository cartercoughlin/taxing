import {
  TaxSoftwareProvider,
  TaxSoftwareIntegration,
  WriteOffItem,
  TaxYearSummary,
  ExportFormat,
  ApiResponse,
} from '@/types';
import { apiGet, apiPost, apiDelete } from './api';
import { API_ENDPOINTS, EXPORT_FORMATS } from '@/constants';

// Integration configurations for each tax software provider
const PROVIDER_CONFIGS: Record<TaxSoftwareProvider, {
  name: string;
  authUrl: string;
  scopes: string[];
  exportFormats: ExportFormat[];
}> = {
  turbotax: {
    name: 'TurboTax',
    authUrl: 'https://auth.intuit.com/oauth2/v1/authorize',
    scopes: ['tax.write', 'tax.read'],
    exportFormats: ['turbotax', 'csv'],
  },
  hrblock: {
    name: 'H&R Block',
    authUrl: 'https://api.hrblock.com/oauth/authorize',
    scopes: ['donations.write', 'profile.read'],
    exportFormats: ['hrblock', 'csv'],
  },
  taxact: {
    name: 'TaxAct',
    authUrl: 'https://api.taxact.com/oauth2/authorize',
    scopes: ['deductions', 'profile'],
    exportFormats: ['taxact', 'csv'],
  },
  taxslayer: {
    name: 'TaxSlayer',
    authUrl: 'https://api.taxslayer.com/oauth/authorize',
    scopes: ['contributions', 'user'],
    exportFormats: ['csv', 'json'],
  },
  freetaxusa: {
    name: 'FreeTaxUSA',
    authUrl: 'https://api.freetaxusa.com/oauth/authorize',
    scopes: ['donations', 'returns'],
    exportFormats: ['csv', 'json'],
  },
  custom_api: {
    name: 'Custom API',
    authUrl: '',
    scopes: [],
    exportFormats: ['json', 'csv'],
  },
};

export interface ExportOptions {
  format: ExportFormat;
  taxYear: number;
  includeDocuments: boolean;
  includeRecipientDetails: boolean;
}

export interface ExportResult {
  fileUrl: string;
  fileName: string;
  format: ExportFormat;
  generatedAt: string;
  itemCount: number;
  totalValue: number;
}

export const integrationService = {
  /**
   * Get list of connected integrations
   */
  getIntegrations: async (): Promise<ApiResponse<TaxSoftwareIntegration[]>> => {
    return apiGet<TaxSoftwareIntegration[]>(API_ENDPOINTS.INTEGRATIONS.LIST);
  },

  /**
   * Connect to a tax software provider
   */
  connect: async (provider: TaxSoftwareProvider): Promise<ApiResponse<{ authUrl: string }>> => {
    const url = API_ENDPOINTS.INTEGRATIONS.CONNECT.replace(':provider', provider);
    return apiPost<{ authUrl: string }>(url);
  },

  /**
   * Disconnect from a tax software provider
   */
  disconnect: async (provider: TaxSoftwareProvider): Promise<ApiResponse<void>> => {
    const url = API_ENDPOINTS.INTEGRATIONS.DISCONNECT.replace(':provider', provider);
    return apiDelete<void>(url);
  },

  /**
   * Sync data with a connected provider
   */
  sync: async (provider: TaxSoftwareProvider): Promise<ApiResponse<{ syncedAt: string; itemCount: number }>> => {
    const url = API_ENDPOINTS.INTEGRATIONS.SYNC.replace(':provider', provider);
    return apiPost<{ syncedAt: string; itemCount: number }>(url);
  },

  /**
   * Export tax year summary
   */
  exportSummary: async (options: ExportOptions): Promise<ApiResponse<ExportResult>> => {
    const url = API_ENDPOINTS.SUMMARY.EXPORT.replace(':taxYear', options.taxYear.toString());
    return apiPost<ExportResult>(url, options);
  },

  /**
   * Generate local export (client-side)
   */
  generateLocalExport: (
    items: WriteOffItem[],
    summary: TaxYearSummary,
    format: ExportFormat
  ): string => {
    switch (format) {
      case 'json':
        return generateJsonExport(items, summary);
      case 'csv':
        return generateCsvExport(items);
      case 'turbotax':
        return generateTurboTaxExport(items, summary);
      case 'hrblock':
        return generateHRBlockExport(items, summary);
      case 'taxact':
        return generateTaxActExport(items, summary);
      case 'irs_form_8283':
        return generateForm8283Export(items, summary);
      default:
        return generateJsonExport(items, summary);
    }
  },

  /**
   * Get provider configuration
   */
  getProviderConfig: (provider: TaxSoftwareProvider) => {
    return PROVIDER_CONFIGS[provider];
  },

  /**
   * Get all available providers
   */
  getAvailableProviders: () => {
    return Object.entries(PROVIDER_CONFIGS).map(([id, config]) => ({
      id: id as TaxSoftwareProvider,
      ...config,
    }));
  },

  /**
   * Get available export formats
   */
  getExportFormats: () => EXPORT_FORMATS,

  /**
   * Validate export format for provider
   */
  isFormatSupportedByProvider: (provider: TaxSoftwareProvider, format: ExportFormat): boolean => {
    const config = PROVIDER_CONFIGS[provider];
    return config.exportFormats.includes(format);
  },
};

// Export generators

function generateJsonExport(items: WriteOffItem[], summary: TaxYearSummary): string {
  const exportData = {
    exportDate: new Date().toISOString(),
    taxYear: summary.taxYear,
    summary: {
      totalItems: summary.totalItems,
      totalValue: summary.totalValue,
      valueByCategory: summary.valueByCategory,
    },
    items: items.map((item) => ({
      id: item.id,
      description: item.description,
      category: item.category.name,
      subcategory: item.subcategory.name,
      itemType: item.itemType.name,
      condition: item.condition,
      quantity: item.quantity,
      fairMarketValue: item.fairMarketValue,
      calculatedValue: item.calculatedValue,
      dateDonated: item.dateDonated,
      recipient: {
        name: item.recipientOrganization.name,
        ein: item.recipientOrganization.ein,
      },
    })),
  };

  return JSON.stringify(exportData, null, 2);
}

function generateCsvExport(items: WriteOffItem[]): string {
  const headers = [
    'Date Donated',
    'Description',
    'Category',
    'Subcategory',
    'Item Type',
    'Condition',
    'Quantity',
    'Fair Market Value',
    'Calculated Value',
    'Recipient Name',
    'Recipient EIN',
  ];

  const rows = items.map((item) => [
    item.dateDonated,
    `"${item.description.replace(/"/g, '""')}"`,
    item.category.name,
    item.subcategory.name,
    item.itemType.name,
    item.condition,
    item.quantity.toString(),
    item.fairMarketValue.toFixed(2),
    item.calculatedValue.toFixed(2),
    `"${item.recipientOrganization.name.replace(/"/g, '""')}"`,
    item.recipientOrganization.ein,
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

function generateTurboTaxExport(items: WriteOffItem[], summary: TaxYearSummary): string {
  // TurboTax TXF format (simplified)
  const lines: string[] = [
    'V042', // Version
    'ATax Write-Off App', // Application name
    `D${summary.taxYear}1231`, // Tax year end date
    '^', // Separator
  ];

  items.forEach((item) => {
    lines.push('TD'); // Transaction type: Donation
    lines.push('N531'); // Line number for non-cash donations
    lines.push(`C1`); // Copy 1
    lines.push(`L1`); // Line 1
    lines.push(`$${item.calculatedValue.toFixed(2)}`);
    lines.push(`X${item.recipientOrganization.name}`);
    lines.push('^');
  });

  return lines.join('\n');
}

function generateHRBlockExport(items: WriteOffItem[], summary: TaxYearSummary): string {
  // H&R Block XML format (simplified)
  const xmlItems = items.map((item) => `
    <Donation>
      <Description>${escapeXml(item.description)}</Description>
      <Category>${escapeXml(item.category.name)}</Category>
      <FairMarketValue>${item.calculatedValue.toFixed(2)}</FairMarketValue>
      <DateDonated>${item.dateDonated}</DateDonated>
      <Recipient>
        <Name>${escapeXml(item.recipientOrganization.name)}</Name>
        <EIN>${item.recipientOrganization.ein}</EIN>
      </Recipient>
    </Donation>
  `).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<HRBlockImport>
  <TaxYear>${summary.taxYear}</TaxYear>
  <TotalDonations>${summary.totalValue.toFixed(2)}</TotalDonations>
  <Donations>
    ${xmlItems}
  </Donations>
</HRBlockImport>`;
}

function generateTaxActExport(items: WriteOffItem[], summary: TaxYearSummary): string {
  // TaxAct CSV format with specific headers
  const headers = [
    'DONATION_TYPE',
    'DESCRIPTION',
    'DATE_DONATED',
    'FAIR_MARKET_VALUE',
    'ORG_NAME',
    'ORG_EIN',
    'CONDITION',
  ];

  const rows = items.map((item) => [
    'NONCASH',
    `"${item.description.replace(/"/g, '""')}"`,
    item.dateDonated,
    item.calculatedValue.toFixed(2),
    `"${item.recipientOrganization.name.replace(/"/g, '""')}"`,
    item.recipientOrganization.ein,
    item.condition.toUpperCase(),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

function generateForm8283Export(items: WriteOffItem[], summary: TaxYearSummary): string {
  // Generate data formatted for IRS Form 8283
  const sectionAItems = items.filter((item) => item.calculatedValue <= 5000);
  const sectionBItems = items.filter((item) => item.calculatedValue > 5000);

  const formData = {
    taxYear: summary.taxYear,
    sectionA: {
      description: 'Donated Property $5,000 or Less',
      totalValue: sectionAItems.reduce((sum, item) => sum + item.calculatedValue, 0),
      items: sectionAItems.map((item, index) => ({
        lineNumber: index + 1,
        descriptionA: item.description,
        descriptionB: item.category.name,
        dateAcquired: item.dateAcquired || 'Various',
        howAcquired: 'Purchase',
        doneeNameAddress: `${item.recipientOrganization.name}\n${item.recipientOrganization.address?.street || ''}, ${item.recipientOrganization.address?.city || ''}, ${item.recipientOrganization.address?.state || ''} ${item.recipientOrganization.address?.zipCode || ''}`,
        dateDonated: item.dateDonated,
        fairMarketValue: item.calculatedValue,
        methodUsed: item.valuationMethod,
      })),
    },
    sectionB: {
      description: 'Donated Property Over $5,000 (Appraisal Required)',
      totalValue: sectionBItems.reduce((sum, item) => sum + item.calculatedValue, 0),
      items: sectionBItems.map((item, index) => ({
        lineNumber: index + 1,
        descriptionOfProperty: item.description,
        physicalCondition: item.condition,
        appraisedFairMarketValue: item.calculatedValue,
        dateOfAppraisal: 'Required',
        appraiserName: 'Qualified Appraiser Required',
      })),
    },
  };

  return JSON.stringify(formData, null, 2);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default integrationService;
