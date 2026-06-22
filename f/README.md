# CollPro - Debt Collection Management System

A comprehensive debt collection management system built with React, TypeScript, and modern web technologies.

## Features

- **Dashboard**: Real-time overview of collection activities, accounts, and performance metrics
- **Debtor Management**: Advanced search, filtering, and detailed debtor profiles
- **Call Management**: Active call monitoring, dialer settings, and call recording
- **Team Management**: User management, role-based access control, and team performance tracking
- **Messaging**: SMS settings, message composition, and communication history
- **Reports**: Comprehensive reporting system with various analytics and insights
- **Settings**: System configuration, AI assistant settings, and maintenance tools

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd starter-1750665955
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173` (or the port shown in the terminal)

### Building for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components (shadcn/ui)
│   ├── home.tsx        # Dashboard component
│   ├── Layout.tsx      # Main layout with navigation
│   └── ...             # Feature-specific components
├── contexts/           # React contexts
│   └── LanguageContext.tsx
├── lib/               # Utility functions
├── types/             # TypeScript type definitions
└── main.tsx           # Application entry point
```

## Key Components

### Dashboard (Home)

- Overview of total accounts and debt outstanding
- Quick search and filtering
- Account cards with risk assessment
- Performance metrics

### Debtor Management

- Advanced search with multiple filters
- Detailed debtor profiles
- Payment history and contact information
- Risk scoring and status tracking

### Call Management

- Active call monitoring
- Dialer settings and configuration
- Call recording management
- Performance tracking

### Team Management

- User management with role-based permissions
- Team performance metrics
- Access level configuration
- Activity monitoring

### Messaging System

- SMS settings and configuration
- Message composition and templates
- Communication history
- Opt-out management

### Reports

- Comprehensive reporting dashboard
- Various report types (performance, legal, aging, etc.)
- Data export capabilities
- Analytics and insights

## User Roles

The system supports multiple user roles with different permissions:

- **Director**: Full system access including settings and user management
- **Manager**: Access to reports, team metrics, and user management
- **Team Leader**: Access to reports and team metrics
- **Collector**: Access to debtor search and payment negotiation tools
- **Auditor**: Read-only access to reports

## Internationalization

The application supports multiple languages:

- English (en)
- Russian (ru)
- Uzbek (uz)

Language can be switched from the user interface.

## Development

### Code Style

- TypeScript for type safety
- ESLint and Prettier for code formatting
- Component-based architecture
- Responsive design with Tailwind CSS

### Adding New Components

1. Create component in appropriate directory under `src/components/`
2. Add route in `App.tsx` if needed
3. Update navigation in `Layout.tsx` if required
4. Add TypeScript types in `src/types/` if needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is proprietary software. All rights reserved.
