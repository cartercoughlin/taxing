# Tax Write-Off Tracker - Web

A web application for tracking charitable donations and calculating tax-deductible values based on IRS guidelines.

## Features

### Item Tracking
- Comprehensive category picker with 8 main categories:
  - Clothing (Men's, Women's, Children's)
  - Household Items (Kitchen, Bedding & Linens, Furniture, Decor)
  - Electronics (Computers, Audio/Video, Small Electronics)
  - Sports & Recreation (Exercise Equipment, Sports Gear, Outdoor)
  - Books & Media (Books, Music & Movies, Games)
  - Toys & Games (Children's Toys, Board Games, Outdoor Toys)
  - Tools & Equipment (Hand Tools, Power Tools, Garden)
  - Vehicles & Large Items (Vehicles, Large Equipment)
- IRS-compliant suggested values based on item condition (Excellent, Good, Fair, Poor)
- Custom value override option
- Quantity tracking
- Total donation value calculation

### AI Photo Recognition
- Take a photo or upload an image of items to donate
- AI-powered item identification using OpenAI Vision (GPT-4o)
- Automatic category, condition, and value estimation
- Select which identified items to add

### Export to Tax Software
- **CSV Export**: Works with TurboTax, H&R Block, TaxAct, Excel, Google Sheets
- **TXF Export**: Direct import into TurboTax, TaxCut, and compatible tax software
- **PDF Export**: Printable summary for your records and tax preparer

### Data Persistence
- Items automatically saved to browser localStorage
- Data persists across sessions (per user)
- Optional Supabase integration for cloud storage

## Tech Stack

- React 19 with TypeScript
- Vite for build tooling
- Zustand for state management
- React Router for navigation
- OpenAI API for photo analysis (server-side)

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables (copy `.env.example` to `.env`):
   ```bash
   # For AI photo analysis (optional)
   OPENAI_API_KEY=your_openai_api_key

   # For cloud storage (optional)
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

This app is configured for deployment on Vercel.

### Environment Variables on Vercel

Set these in your Vercel project settings:
- `OPENAI_API_KEY` - Required for AI photo analysis

### Deploy

```bash
npx vercel --prod
```

Live URL: https://web-cartercoughlins-projects.vercel.app

## API Routes

### POST /api/analyze-photo

Analyzes a photo using OpenAI Vision to identify donation items.

**Request:**
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Response:**
```json
{
  "items": [
    {
      "name": "Men's Dress Shirt",
      "category": "Clothing",
      "subcategory": "Men's Clothing",
      "condition": "good",
      "estimatedValue": 8
    }
  ]
}
```

## Mobile Installation (PWA)

This app is a Progressive Web App (PWA) and can be installed on your phone:

### iPhone/iPad:
1. Open the app URL in Safari
2. Tap the Share button (square with arrow)
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add"

### Android:
1. Open the app URL in Chrome
2. Tap the menu (three dots)
3. Tap "Install app" or "Add to Home Screen"

The app will work offline and feel like a native app.
