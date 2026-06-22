# Coll Pro - Unified Web System

## 🚀 Overview

Coll Pro is now a **unified web application system** that consolidates all functionality into a single, cohesive platform. All separate HTML pages have been integrated into the main React application.

## ✅ System Integration Completed

### 🔧 What Was Fixed

1. **Consolidated Multiple Pages**: All separate HTML files (`debug-react.html`, `test-simple.html`, `test-system-settings.html`) have been integrated into the main application
2. **Fixed Import Path Inconsistencies**: Standardized all imports to use the `@/` alias
3. **Unified Navigation**: All features accessible through the main application router
4. **Error Handling**: Comprehensive error boundaries and fallback UI
5. **Authentication**: Centralized login system with protected routes

### 🎯 Main Features

| Feature               | Description                                 | Route                              |
| --------------------- | ------------------------------------------- | ---------------------------------- |
| **Dashboard**         | Analytics, metrics, and overview            | `/dashboard`                       |
| **Debtor Management** | Search, view, and manage debtors            | `/debtor-search-view`              |
| **Team Management**   | User roles, permissions, and team analytics | `/team-management`                 |
| **SMS System**        | Message composition and SMS settings        | `/sms-settings`, `/messages-view`  |
| **Dialer System**     | Call management and dialer settings         | `/dialer-page`, `/dialer-settings` |
| **System Settings**   | Configuration and admin settings            | `/system-settings`                 |
| **Reports**           | Analytics and data export                   | `/reports-overview`                |
| **User Management**   | User accounts and access levels             | `/users-page`                      |

## 🚀 Quick Start

### Option 1: Use the Unified Script (Recommended)

```powershell
./unified-system.ps1
```

### Option 2: Manual Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Option 3: Use Existing Scripts

```powershell
# Full setup and run
./fix-and-run.ps1

# Quick fix
./final-fix.ps1
```

## 🌐 Access the Application

Once running, access the unified system at:

- **Main Application**: http://localhost:5173
- **Login**: Use quick login buttons or credentials from `LOGIN_CREDENTIALS.md`

## 📁 System Architecture

```
src/
├── components/          # All UI components
│   ├── ui/             # Shadcn/ui components
│   ├── Layout.tsx      # Main application layout
│   ├── ErrorBoundary.tsx # Error handling
│   └── [feature-components]
├── contexts/           # React contexts (Auth, Language, Sync)
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and API
├── services/           # Data services and sync
├── types/              # TypeScript type definitions
└── constants/          # Application constants
```

## 🔐 Authentication System

The unified system includes:

- **Quick Login Buttons**: Instant access with predefined roles
- **Traditional Login**: Username/password authentication
- **Protected Routes**: Role-based access control
- **Session Management**: Persistent authentication state

## ⚙️ Configuration

### Environment Setup

- Copy `.env.example` to `.env` for environment variables
- Configure API endpoints in `vite.config.ts`
- Backend server runs on port 3001 (optional)

### Key Configuration Files

- `vite.config.ts` - Vite configuration with `@/` alias
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `components.json` - UI component configuration

## 🔧 System Settings

Access comprehensive settings through `/system-settings`:

- **General Settings**: Timezone, date format, system status
- **SMS Configuration**: Sender IDs, message templates, auto-reply
- **AI Dialer Settings**: Voice settings, dialing modes, AI configuration
- **API Settings**: External integrations and webhooks
- **User Management**: Access levels, permissions, team structure

## 📊 Features Overview

### Dashboard Analytics

- Real-time metrics and KPIs
- User performance tracking
- Call statistics and success rates
- Payment collection analytics

### Debtor Management

- Advanced search and filtering
- Individual debtor profiles
- Payment history and notes
- Batch operations and imports

### Communication Tools

- SMS messaging system with templates
- Auto-dialer with AI integration
- Call recording and playback
- Message scheduling and automation

### Team Management

- User role management
- Performance analytics
- Team collaboration tools
- Access level configuration

### Reports & Export

- Comprehensive reporting suite
- Data export in multiple formats
- Scheduled report generation
- Custom report builder

## 🛠️ Development

### Scripts Available

```json
{
  "dev": "vite", // Start development server
  "build": "tsc && vite build", // Build for production
  "preview": "vite preview", // Preview production build
  "type-check": "tsc --noEmit" // Type checking only
}
```

### Adding New Features

1. Create components in `src/components/`
2. Add routes in `src/App.tsx`
3. Update navigation in `src/components/Layout.tsx`
4. Add types in `src/types/`

## 🔍 Troubleshooting

### Common Issues

1. **Import Errors**: All imports should use `@/` alias
2. **Build Failures**: Run `npm install --force` if dependency issues
3. **TypeScript Errors**: Check `tsconfig.json` configuration
4. **UI Components**: Ensure all shadcn/ui components are properly installed

### Debug Mode

If issues persist, the legacy debug pages are available but redirect to the main app:

- `debug-react.html` → Auto-redirects to main app
- `test-simple.html` → Setup guide with auto-redirect
- `test-system-settings.html` → System settings info with redirect

## 📞 Support

For issues or questions:

1. Check the console for error messages (F12)
2. Review the error boundaries for detailed error info
3. Check network requests in developer tools
4. Verify all dependencies are installed correctly

## 🎉 Success Indicators

The unified system is working correctly when you see:

- ✅ Login page with quick access buttons
- ✅ Main dashboard with sidebar navigation
- ✅ All features accessible through the main menu
- ✅ Consistent UI design across all pages
- ✅ Real-time data updates and sync
- ✅ Toast notifications for user actions

---

**Status**: ✅ **UNIFIED SYSTEM READY**

All pages and features have been successfully integrated into a single, cohesive web application.
