# Tax Write-Off Tracker

A comprehensive cross-platform React Native application for itemizing, tracking, and calculating tax write-offs from charitable donations. Available on iOS, Android, and web browsers.

## Features

### Core Functionality

- **Item Management**: Add, edit, and track donated items with detailed categorization
- **Automatic Value Calculation**: Uses IRS Publication 561 guidelines and thrift store pricing to calculate fair market value
- **State-Authorized Forms**: Supports federal and state-specific tax write-off rules for all 50 states + DC
- **Category Hierarchy**: Organized categories (e.g., Clothing → Men's Clothing → Dress Shirt) for accurate valuation
- **Document Management**: Attach receipts, photos, and appraisals to donation records

### Tax Software Integration

- **Export Formats**: PDF, CSV, JSON, IRS Form 8283
- **Direct Integration**: Connect with TurboTax, H&R Block, TaxAct, and other tax software
- **API Support**: RESTful API for custom integrations

### Family Sharing

- **Family Groups**: Create and manage household accounts
- **Role-Based Access**: Admin, Member, and Viewer roles with customizable permissions
- **Invitation System**: Invite family members via email
- **Shared Data**: View combined family donation totals

### User Management

- **Secure Authentication**: JWT-based authentication with secure token storage
- **Profile Management**: Update user information and tax filing status
- **Multi-Year Support**: Track donations across multiple tax years

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- For iOS development: Xcode 14+ and CocoaPods
- For Android development: Android Studio with SDK 31+

### Installation

1. Clone the repository:
```bash
git clone https://github.com/cartercoughlin/taxing.git
cd taxing
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your environment variables:
```env
EXPO_PUBLIC_API_URL=https://api.taxwriteoff.app/v1
```

5. Start the development server:
```bash
npm start
```

### Running on Different Platforms

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Web Browser
npm run web
```

### Building for Production

```bash
# Build for Android
npm run build:android

# Build for iOS
npm run build:ios

# Export for web
npm run build:web
```

## Deployment

### iOS App Store Deployment

#### Prerequisites
- Apple Developer Account ($99/year)
- Xcode installed (for certificates)
- EAS CLI installed: `npm install -g eas-cli`

#### Initial Setup

1. **Login to EAS:**
```bash
eas login
```

2. **Initialize EAS for your project:**
```bash
eas init
```
This will create a project on Expo's servers and update `app.json` with your project ID.

3. **Configure App Store Connect credentials in `eas.json`:**
```json
{
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "your-app-store-connect-app-id",
        "appleTeamId": "YOUR_TEAM_ID"
      }
    }
  }
}
```

4. **Create your app in App Store Connect:**
   - Go to [App Store Connect](https://appstoreconnect.apple.com)
   - Create a new app with bundle ID: `com.taxwriteoff.app`
   - Note your App Store Connect App ID (numeric ID from the URL)

#### Build and Submit

```bash
# Build for iOS App Store
npm run build:ios

# Or build and submit in one command
npm run deploy:ios
```

#### Manual Submission (Alternative)
```bash
# Build first
eas build --platform ios --profile production

# Then submit
eas submit --platform ios
```

### Web Deployment (Vercel)

#### Prerequisites
- Vercel account (free tier available)
- Vercel CLI: `npm install -g vercel`

#### Initial Setup

1. **Login to Vercel:**
```bash
vercel login
```

2. **Link your project:**
```bash
vercel link
```

#### Deploy

```bash
# Deploy to production
npm run deploy:web

# Or preview deployment
vercel
```

#### Environment Variables
Set these in Vercel dashboard (Settings → Environment Variables):
- `EXPO_PUBLIC_API_URL`: Your backend API URL

#### Custom Domain
1. Go to Vercel dashboard → Your project → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed

### Deployment Checklist

#### Before iOS Release
- [ ] Update version in `app.json` (version and buildNumber)
- [ ] Test on physical iOS device
- [ ] Review App Store guidelines compliance
- [ ] Prepare App Store listing (screenshots, description)
- [ ] Set up App Privacy details in App Store Connect

#### Before Web Release
- [ ] Test on multiple browsers (Chrome, Safari, Firefox)
- [ ] Verify responsive design on mobile browsers
- [ ] Set up proper environment variables
- [ ] Configure custom domain (optional)

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── common/          # Generic components (Button, Input, Card, etc.)
│   └── items/           # Item-specific components
├── constants/           # App constants and configuration
│   ├── taxCategories.ts # Write-off categories and pricing
│   ├── stateForms.ts    # State-specific tax rules
│   └── index.ts         # General constants
├── hooks/               # Custom React hooks
│   ├── useAuth.ts       # Authentication hook
│   ├── useWriteOffItems.ts # Items management hook
│   └── useFamily.ts     # Family management hook
├── navigation/          # Navigation configuration
├── screens/             # Screen components
│   ├── auth/            # Authentication screens
│   └── main/            # Main app screens
├── services/            # API and business logic
│   ├── api.ts           # API client configuration
│   ├── authService.ts   # Authentication service
│   ├── valueCalculationService.ts # Value calculation logic
│   ├── familyService.ts # Family management service
│   └── integrationService.ts # Tax software integrations
├── store/               # Zustand state management
│   ├── authStore.ts     # Auth state
│   ├── itemsStore.ts    # Items state
│   └── familyStore.ts   # Family state
└── types/               # TypeScript type definitions
```

## Tax Categories

The app includes comprehensive tax write-off categories based on IRS guidelines:

| Category | Subcategories | Example Items |
|----------|---------------|---------------|
| Clothing | Men's, Women's, Children's, Accessories | Dress shirts, jeans, coats, shoes |
| Household Items | Furniture, Appliances, Kitchenware, Linens | Sofas, microwaves, dishes, bedding |
| Electronics | Computers, Phones, Entertainment | Laptops, TVs, gaming consoles |
| Sporting Goods | Equipment, Fitness | Golf clubs, bicycles, weights |
| Books & Media | Books, Media | Hardcovers, DVDs, video games |
| Toys & Games | Toys, Games & Puzzles | Action figures, board games |
| Vehicles | Cars & Trucks, Boats | (Requires qualified appraisal) |
| Art & Collectibles | Artwork, Collectibles | (Requires qualified appraisal) |

## Value Calculation

Values are calculated based on:

1. **Item Type**: Each item type has default pricing based on thrift store values
2. **Condition**: Excellent, Good, Fair, or Poor with corresponding value adjustments
3. **Quantity**: Multiple items are calculated appropriately
4. **IRS Guidelines**: Follows IRS Publication 561 rules

### Condition Descriptions

| Condition | Description | Value Range |
|-----------|-------------|-------------|
| Excellent | Like new, minimal wear, fully functional | 80-120% of typical |
| Good | Shows some wear but well-maintained | 80-120% of good typical |
| Fair | Noticeable wear, may have minor defects | 80-120% of fair typical |
| Poor | Heavy wear, may need repairs | 80-120% of poor typical |

### IRS Form Requirements

- **Under $500**: Schedule A only
- **$500 - $5,000**: Form 8283 Section A required
- **Over $5,000**: Form 8283 Section B + qualified appraisal required

## State Tax Rules

The app includes state-specific rules for all 50 states:

- **Full Deduction States**: Alabama, Arizona, California, etc.
- **No Income Tax States**: Alaska, Florida, Nevada, Texas, etc.
- **Limited/No Deduction States**: Connecticut, Illinois, Massachusetts, etc.

See `src/constants/stateForms.ts` for complete state rules.

## Family Sharing

### Roles and Permissions

| Permission | Admin | Member | Viewer |
|------------|-------|--------|--------|
| Add Items | ✓ | ✓ | ✗ |
| Edit Items | ✓ | ✓ | ✗ |
| Delete Items | ✓ | ✗ | ✗ |
| Invite Members | ✓ | ✗ | ✗ |
| Manage Settings | ✓ | ✗ | ✗ |
| View All Items | ✓ | ✓ | ✓ |
| Export Data | ✓ | ✓ | ✗ |

### Invitation Flow

1. Admin creates invitation with email and role
2. Invitee receives email with unique token
3. Invitee accepts/declines via app or link
4. Upon acceptance, user gains family access

## API Integration

### Export Formats

```javascript
// JSON Export
{
  "exportDate": "2024-01-15T10:30:00Z",
  "taxYear": 2024,
  "summary": {
    "totalItems": 45,
    "totalValue": 1250.00,
    "valueByCategory": [...]
  },
  "items": [...]
}

// CSV Export
Date Donated,Description,Category,Condition,Quantity,Value,...

// TurboTax TXF Format
V042
ATax Write-Off App
D20241231
...
```

### Tax Software Connections

The app supports OAuth-based connections to:

- TurboTax (Intuit)
- H&R Block
- TaxAct
- TaxSlayer
- FreeTaxUSA
- Custom API endpoints

## Technology Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **State Management**: Zustand
- **Navigation**: React Navigation
- **HTTP Client**: Axios
- **Data Fetching**: TanStack Query
- **Validation**: Zod
- **Secure Storage**: Expo SecureStore

## Scripts

```bash
npm start          # Start Expo development server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run on web
npm test           # Run tests
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript checks
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `EXPO_PUBLIC_API_URL` | Backend API URL | `https://api.taxwriteoff.app/v1` |

## Security

- JWT tokens stored in SecureStore (native) or localStorage (web)
- Automatic token refresh on expiration
- Role-based access control for family features
- No sensitive data stored in plain text

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- Email: support@taxwriteoff.app
- Issues: [GitHub Issues](https://github.com/cartercoughlin/taxing/issues)

## Disclaimer

This application is intended to assist with tracking charitable donations for tax purposes. It does not constitute tax advice. Always consult with a qualified tax professional for specific tax guidance. The values provided are estimates based on general guidelines and may not reflect actual fair market value in all cases.

---

Built with React Native and Expo
