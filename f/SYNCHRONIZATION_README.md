# Page Synchronization System

This comprehensive synchronization system enables real-time data sharing and state management across all browser tabs, windows, and user sessions in your React application.

## Features Implemented

### ✅ 1. Real-time Data Synchronization

- **WebSocket/SSE Support**: Connect to real-time servers for live updates
- **Cross-tab Communication**: BroadcastChannel API for instant sync between tabs
- **Automatic Refresh**: Configurable auto-refresh intervals
- **Conflict Resolution**: Handles concurrent data modifications

### ✅ 2. State Synchronization

- **Form Data Sync**: Form inputs synchronized across all tabs
- **Filter Sync**: Search filters and table states shared
- **User Preferences**: Settings and preferences synced
- **Navigation State**: Current page and navigation state shared

### ✅ 3. Navigation Synchronization

- **Cross-tab Navigation**: Track which pages users are viewing
- **Active User Tracking**: See which users are on which pages
- **Navigation History**: Sync navigation state across sessions

### ✅ 4. User Session Synchronization

- **Activity Tracking**: Monitor user activity (active/idle/away)
- **Session Status**: Real-time user status updates
- **Multi-tab Session**: Coordinate session state across tabs

## Components & Architecture

### Core Components

1. **SyncContext** (`src/contexts/SyncContext.tsx`)
   - Central context provider for synchronization state
   - Manages BroadcastChannel communication
   - Handles user activity tracking

2. **Sync Hooks** (`src/hooks/useSyncHooks.ts`)
   - `useRealTimeSync`: Real-time data synchronization
   - `useFormSync`: Form data synchronization
   - `useFilterSync`: Filter state synchronization
   - `useNavigationSync`: Navigation synchronization
   - `useSessionSync`: User session synchronization
   - `useNotificationSync`: Notification synchronization
   - `usePreferencesSync`: User preferences synchronization

3. **Higher-Order Components** (`src/components/withPageSync.tsx`)
   - `withPageSync`: Wraps components with sync functionality
   - `createSyncPage`: Utility to create sync-enabled pages
   - `usePageSync`: Hook for page-level synchronization

4. **Services**
   - `realTimeService`: WebSocket/SSE real-time communication
   - `dataSyncService`: Data synchronization and conflict resolution
   - `syncInitService`: Initialization and configuration

### UI Components

1. **SyncStatus** (`src/components/SyncStatus.tsx`)
   - Real-time sync status indicator
   - Connection status display
   - Active users counter
   - Detailed sync information dialog

2. **SyncDemo** (`src/components/SyncDemo.tsx`)
   - Comprehensive demo of all sync features
   - Interactive examples of each sync type
   - Real-time status monitoring

## Usage Guide

### Basic Setup

The sync system is automatically initialized when your app starts. It's already integrated into your main App component.

### Using Form Sync

```tsx
import { useFormSync } from "../hooks/useSyncHooks";

const MyForm = () => {
  const { formData, updateFormData, resetForm } = useFormSync("my-form");

  return (
    <form>
      <input
        value={formData.name || ""}
        onChange={(e) => updateFormData("name", e.target.value)}
      />
      <button onClick={resetForm}>Reset</button>
    </form>
  );
};
```

### Using Filter Sync

```tsx
import { useFilterSync } from "../hooks/useSyncHooks";

const MyTable = () => {
  const { filters, updateFilter, clearFilters } = useFilterSync("my-table");

  return (
    <div>
      <select
        value={filters.status || ""}
        onChange={(e) => updateFilter("status", e.target.value)}
      >
        <option value="">All</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      <button onClick={clearFilters}>Clear</button>
    </div>
  );
};
```

### Using Real-time Sync

```tsx
import { useRealTimeSync } from "../hooks/useSyncHooks";

const MyComponent = () => {
  const { data, updateData, loading, error } = useRealTimeSync("my-data");

  const handleUpdate = () => {
    updateData({ timestamp: Date.now(), value: Math.random() });
  };

  return (
    <div>
      {loading && <p>Syncing...</p>}
      {error && <p>Error: {error}</p>}
      <p>Data: {JSON.stringify(data)}</p>
      <button onClick={handleUpdate}>Update</button>
    </div>
  );
};
```

### Using withPageSync HOC

```tsx
import { withPageSync } from "../components/withPageSync";

const MyPage = ({ syncData, updateSyncData, isOnline }) => {
  return (
    <div>
      <p>Online: {isOnline ? "Yes" : "No"}</p>
      <p>Sync Data: {JSON.stringify(syncData)}</p>
      <button onClick={() => updateSyncData({ updated: Date.now() })}>
        Update
      </button>
    </div>
  );
};

export default withPageSync(MyPage, {
  dataKey: "my-page-data",
  autoRefresh: true,
  refreshInterval: 30000,
  showSyncStatus: true,
});
```

## Testing the Synchronization

### 1. Open Multiple Tabs

- Open your application in multiple browser tabs
- Navigate to `/sync-demo` to see the interactive demo
- Changes made in one tab will instantly appear in all other tabs

### 2. Test Form Synchronization

- Fill out the form in one tab
- Switch to another tab - the form data should be synchronized
- Changes are saved automatically as you type

### 3. Test Filter Synchronization

- Set filters in one tab
- Switch to another tab - filters should be applied
- Clear filters in one tab - they clear in all tabs

### 4. Test Real-time Updates

- Click the "Simulate Update" button in one tab
- Watch the data update in all other tabs instantly
- Progress bars and counters sync in real-time

### 5. Test Navigation Sync

- Navigate between pages in different tabs
- Check the "Active Users" section to see which pages users are on
- Navigation state is tracked across all tabs

## Configuration

### Environment Variables

```env
# WebSocket server URL (optional)
VITE_WS_URL=ws://localhost:8080

# Server-Sent Events URL (optional)
VITE_SSE_URL=http://localhost:8080/events

# Sync interval in milliseconds
VITE_SYNC_INTERVAL=30000

# Enable debug logging
VITE_SYNC_DEBUG=true
```

### Sync Configuration

You can customize the sync behavior by modifying the configuration in `main.tsx`:

```tsx
syncInitService.initialize({
  userId: "your-user-id",
  userName: "Your User Name",
  enableWebSocket: true, // Enable WebSocket connection
  enableSSE: false, // Enable Server-Sent Events
  enableOfflineSync: true, // Enable offline synchronization
  autoSync: true, // Enable automatic synchronization
  syncInterval: 30000, // Sync interval in milliseconds
  debug: true, // Enable debug logging
});
```

## Advanced Features

### Conflict Resolution

The system automatically detects conflicts when multiple users edit the same data:

```tsx
import { handleSyncConflict } from "../utils/syncUtils";

// Resolve conflict by choosing local version
handleSyncConflict(conflictId, "local");

// Resolve conflict by choosing remote version
handleSyncConflict(conflictId, "remote");

// Resolve conflict by merging data
handleSyncConflict(conflictId, "merge", (local, remote) => {
  return { ...local, ...remote, mergedAt: Date.now() };
});
```

### Offline Synchronization

The system queues changes when offline and syncs them when connection is restored:

```tsx
// Changes are automatically queued when offline
updateData({ offlineChange: true });

// When connection is restored, queued changes are synchronized
```

### Performance Monitoring

Monitor sync performance and health:

```tsx
import { createSyncMonitor } from "../utils/syncUtils";

const monitor = createSyncMonitor();

// Get sync statistics
const stats = monitor.getSyncStats();

// Check sync health
const health = monitor.checkSyncHealth();
```

## API Reference

### Hooks

- `useRealTimeSync(dataKey)` - Real-time data synchronization
- `useFormSync(formId)` - Form data synchronization
- `useFilterSync(filterKey)` - Filter state synchronization
- `useNavigationSync()` - Navigation synchronization
- `useSessionSync()` - User session synchronization
- `useNotificationSync()` - Notification synchronization
- `usePreferencesSync()` - User preferences synchronization
- `useCrossTabSync()` - Cross-tab synchronization status
- `useAutoRefresh(fn, interval)` - Automatic data refresh

### Higher-Order Components

- `withPageSync(Component, config)` - Wraps component with sync functionality
- `createSyncPage(Component, config)` - Creates sync-enabled page component

### Services

- `realTimeService` - WebSocket/SSE communication
- `dataSyncService` - Data synchronization and conflict resolution
- `syncInitService` - Initialization and configuration

### Utilities

- `createSyncAPI(baseAPI, entityName, userId)` - Creates sync-enabled API wrapper
- `createSyncFormHandlers(formId, userId)` - Creates sync-enabled form handlers
- `createSyncTableHandlers(tableId, userId)` - Creates sync-enabled table handlers
- `handleSyncConflict(conflictId, strategy, mergeFunction)` - Resolves sync conflicts

## Troubleshooting

### Common Issues

1. **Sync not working between tabs**
   - Check if BroadcastChannel is supported in your browser
   - Ensure tabs are from the same origin

2. **Data not persisting**
   - Check localStorage quota
   - Verify sync operations are being saved

3. **High memory usage**
   - Reduce sync interval
   - Clear old sync data regularly

4. **Connection issues**
   - Check WebSocket/SSE server status
   - Verify network connectivity

### Debug Information

Enable debug logging to see sync operations:

```tsx
syncInitService.updateConfig({ debug: true });

// Get detailed debug information
const debugInfo = syncInitService.getDebugInfo();
console.log(debugInfo);
```

## Browser Support

- ✅ Chrome 54+
- ✅ Firefox 38+
- ✅ Safari 10.1+
- ✅ Edge 79+

Features requiring BroadcastChannel API:

- Cross-tab synchronization
- Real-time updates between tabs

## Performance Considerations

- Sync operations are debounced to prevent excessive updates
- Data is compressed for storage efficiency
- Automatic cleanup of old sync data
- Configurable sync intervals for performance tuning

## Security

- All sync data is stored locally (localStorage/sessionStorage)
- No sensitive data is transmitted via BroadcastChannel
- Sync operations include user authentication where applicable
- Conflict resolution respects user permissions

## Contributing

To extend the synchronization system:

1. Add new sync hooks in `src/hooks/useSyncHooks.ts`
2. Extend the SyncContext with new state properties
3. Add new utility functions in `src/utils/syncUtils.ts`
4. Update the SyncDemo component with new examples

## License

This synchronization system is part of your application and follows the same license terms.
