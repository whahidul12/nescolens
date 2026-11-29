# NESCO Lens - Prepaid Smart Meter Dashboard

A modern, fully-featured TypeScript web application for real-time NESCO prepaid electricity meter monitoring. Built with TanStack Start, React Query, and Recharts with comprehensive bilingual support (English & Bangla).

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-100%25-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🔋 Real-Time Balance Monitoring
- Live balance checking with refresh capability
- Balance history tracking with delta calculations
- Low-balance alerts with configurable thresholds
- Daily average spend calculation
- Estimated days remaining indicator

### 📊 Rich Data Visualization (Recharts)
- **Balance Trend Chart**: Area chart showing balance progression over time
- **Monthly Spend Chart**: Composed bar chart with spend/usage/recharge comparison and average reference line
- **Payment Channel Distribution**: Bar chart showing recharge amounts by payment method (bKash, Rocket, Nagad, etc.)
- **Run-Rate Indicator**: Visual gauge showing remaining days and balance health

### 👤 Customer & Meter Management
- Comprehensive customer information display (name, address, office, feeder, tariff, etc.)
- Multi-meter support: Save and switch between multiple meters
- Custom nicknames for saved meters (e.g., "Home", "Shop", "Parents")
- Pin/unpin frequently used meters
- Quick customer number lookup from top bar

### 💳 Recharge History
- Detailed recharge records table
- 20-digit meter token display with one-click copy
- Payment channel tracking (bKash, Rocket, Nagad, DBBL, etc.)
- Status indicators (Success/সফল, Pending, Failed)
- Sortable and filterable history

### 📈 Monthly Consumption Analytics
- Monthly usage, recharge, and discount tracking
- Total spent and monthly average calculations
- Peak month identification
- Interactive charts with hover tooltips

### 🌐 Bilingual Support (i18n)
- Complete English & Bangla (বাংলা) translations
- Automatic Bangla numeral conversion
- BDT currency formatting (৳)
- Locale-aware date formatting
- Instant language switching

### 🎨 Modern UI/UX
- **Responsive Design**: Mobile-first with bottom nav, tablet/desktop with sidebar
- **OKLCH Color System**: Three-shade layering (BG Dark, BG, BG Light)
- **Light & Dark Modes**: Smooth theme transitions with system preference detection
- **Glass morphism effects**: Frosted glass surfaces with backdrop blur
- **Tailwind CSS v4**: Modern utility-first styling with custom OKLCH variables
- **Lucide Icons**: Crisp, modern icon library

### ⚙️ Settings & Preferences
- Configurable low-balance threshold
- Language preferences (English/Bangla)
- Theme preferences (Light/Dark)
- Persistent settings via localStorage with Zod validation

## 🏗️ Architecture

### Tech Stack
- **Framework**: TanStack Start v1.169 (React 19 + File-based routing)
- **State Management**: TanStack Query v5.108 (Server state caching)
- **Styling**: Tailwind CSS v4.1 with OKLCH variables
- **Charts**: Recharts v3.11
- **Validation**: Zod v4.6
- **Icons**: Lucide React v0.577
- **TypeScript**: v6.0 (Strict mode + noUncheckedIndexedAccess)

### Server-Client Boundary
```
NESCO Portal
    ↓
Server Client (w/ CookieJar + fetch-cookie)
    ↓
Zod Validation
    ↓
API Routes (/api/balance, /api/customer-info, etc.)
    ↓
TanStack Query Hooks
    ↓
React Components
```

### Folder Structure
```
src/
├── features/
│   ├── nesco/
│   │   ├── server/          # NESCO client, CookieJar, fetch logic
│   │   ├── api/             # Server function wrappers
│   │   ├── components/      # Balance, Customer, Charts, etc.
│   │   ├── hooks/           # TanStack Query hooks
│   │   ├── schemas/         # Zod validation schemas
│   │   └── types/           # TypeScript interfaces
│   ├── meters/
│   │   ├── components/      # Meter input, switcher, manager
│   │   ├── hooks/           # Meter state + checking log
│   │   ├── schemas/         # Meter & settings schemas
│   │   └── types/
│   └── i18n/
│       ├── locales/         # en.ts, bn.ts
│       ├── context/         # I18nProvider + formatters
│       └── types.ts
├── shared/
│   ├── components/          # AppShell, TopBar, etc.
│   ├── lib/                 # Theme, utils (cn)
│   └── types/
├── routes/
│   ├── __root.tsx           # Root layout with providers
│   ├── index.tsx            # Dashboard
│   ├── history.tsx          # Recharge history
│   ├── consumption.tsx      # Monthly consumption
│   ├── meters.tsx           # Meter management
│   ├── settings.tsx         # Settings page
│   └── api/                 # API routes
│       ├── balance.ts
│       ├── customer-info.ts
│       ├── recharge-history.ts
│       └── monthly-consumption.ts
└── styles.css               # Tailwind + OKLCH theme
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm 9+

### Installation
```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Preview production build
pnpm run preview
```

### Development
The dev server runs at `http://localhost:3000` with hot module replacement.

### Environment
No environment variables required for local development. The app uses mock data or connects to the NESCO portal API.

## 🎯 Usage

1. **Enter Customer Number**: Use the search bar in the top nav to enter any NESCO prepaid customer/account number
2. **View Dashboard**: See real-time balance, run-rate indicator, charts, and customer info
3. **Check History**: Navigate to Recharge History to view detailed top-up records
4. **Analyze Consumption**: Review monthly usage patterns and spending trends
5. **Manage Meters**: Save multiple meters with nicknames for quick switching
6. **Configure Settings**: Adjust low-balance threshold, language, and theme

## 🔧 Key Design Decisions

### Server Function Architecture
- **Problem**: TanStack Start v1.169's import protection prevents `createServerFn` from being imported in client-reachable modules
- **Solution**: API routes (`/api/*`) with standard fetch from client hooks
- **Benefit**: Clean server/client boundary, no bundling issues, easy to test

### Type Safety
- **Strict TypeScript** with `noUncheckedIndexedAccess`
- **Zod schemas** for all external data (API responses, localStorage)
- **Discriminated unions** for error handling
- **Explicit null handling** everywhere

### State Management
- **TanStack Query** for server state (balance, customer info, recharge history)
- **React Context** for UI state (language, theme)
- **localStorage** for persistence (meters, checking log, settings)
- **No global Redux/Zustand** - keeps state close to usage

### Styling Strategy
- **OKLCH color space** for perceptually uniform colors
- **Three-shade layering**: BG Dark → BG → BG Light for depth
- **Custom CSS variables** for seamless theme switching
- **Tailwind utilities** for rapid development
- **No inline styles** except dynamic chart colors

## 📱 Responsive Breakpoints

- **Mobile** (`< 768px`): Single column, bottom navigation
- **Tablet** (`768px - 1023px`): Two columns, sidebar navigation
- **Desktop** (`≥ 1024px`): Multi-column grids, sidebar navigation

## 🌍 i18n Implementation

### Number Formatting
```typescript
// English: 1,234.56
// Bangla: ১,২৩৪.৫৬
formatNumber(1234.56, 2) // locale-aware
```

### Currency Formatting
```typescript
// English: ৳ 1,234.56
// Bangla: ৳ ১,২৩৪.৫৬
formatCurrency(1234.56) // always uses ৳ symbol
```

### Date Formatting
```typescript
// English: 15 Jan 2025, 14:30
// Bangla: ১৫ Jan ২০২৫, ১৪:৩০
formatDate(new Date(), 'dd MMM yyyy, HH:mm')
```

## 🔐 Security Considerations

- **Server-only code**: NESCO client, CookieJar, and sensitive logic stay on server
- **Input validation**: Zod schemas validate all user input and API responses
- **No secrets in client**: API keys and credentials never bundled
- **HTTPS only**: Portal connections use HTTPS with timeout protection
- **XSS protection**: React escapes all user content automatically

## 🧪 Testing Strategy

### Type Safety
- TypeScript strict mode catches errors at compile time
- Zod schemas validate at runtime
- `noUncheckedIndexedAccess` prevents array/object access bugs

### Manual Testing Checklist
- [ ] Enter customer number and verify data loads
- [ ] Switch language (English ↔ Bangla) and verify translations
- [ ] Toggle theme (Light ↔ Dark) and verify colors
- [ ] Add/edit/delete saved meters
- [ ] Copy recharge token and verify clipboard
- [ ] Check balance and verify checking log updates
- [ ] Navigate all pages and verify routing
- [ ] Test responsive layout on mobile/tablet/desktop
- [ ] Verify charts render correctly with data

## 📦 Build Output

Production build generates optimized bundles:
- **Client bundle**: Minified React + components
- **Server bundle**: API routes + NESCO client
- **Static assets**: CSS, fonts, images
- **Route tree**: Auto-generated from file structure

## 🤝 Contributing

This is a demonstration project. For production use:
1. Add comprehensive error boundaries
2. Implement proper authentication if needed
3. Add unit tests (Vitest) and E2E tests (Playwright)
4. Set up CI/CD pipeline
5. Add monitoring and analytics
6. Implement proper logging

## 📄 License

MIT License - feel free to use this code as a template or reference.

## 🙏 Acknowledgments

- **TanStack Team**: For the excellent Start, Router, and Query libraries
- **Tailwind Labs**: For Tailwind CSS and the utility-first approach
- **Recharts Team**: For the flexible charting library
- **NESCO**: For the prepaid electricity infrastructure (this is an unofficial tool)

## 📞 Support

For issues, questions, or feature requests, please open a GitHub issue.

---

**Built with ❤️ using 100% TypeScript**
