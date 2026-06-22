# System Maintenance & Advanced Debtor Search Synchronization

This documentation describes the synchronization system implemented between the System Maintenance page and Advanced Debtor Search page.

## Features Implemented

### 1. Real-time Cross-Page Synchronization

- **Data Sharing**: Share search results, filters, and operational data between pages
- **Live Updates**: Real-time synchronization using BroadcastChannel API
- **State Management**: Persistent state management across browser tabs and windows

### 2. Bi-directional Data Flow

#### From Maintenance to Debtor Search:

- **Import Results**: Imported data from batch operations automatically appears in search results
- **System Status**: System health and operational status shared with search page
- **Operation Status**: Import/export operation progress and results

#### From Debtor Search to Maintenance:

- **Search Results**: Search results can be synchronized to maintenance for export operations
- **Selected Records**: Selected debtors can be queued for batch operations in maintenance
- **Export Requests**: Export requests automatically sent to maintenance page

### 3. Maintenance Page Enhancements

#### New Synchronization Tab

- **Cross-page Status**: Shows connection status with Debtor Search page
- **Available Data**: Displays search results and selected records from Debtor Search
- **Sync Operations**: Real-time tracking of synchronization operations
- **Auto-sync Controls**: Enable/disable automatic synchronization

#### Enhanced Operations

- **Sync-aware Imports**: Import operations automatically sync data to Debtor Search
- **Export Processing**: Handle export requests from Debtor Search page
- **Batch Operations**: Process batch operations on selected debtors from search page

### 4. Debtor Search Page Enhancements

#### Sync Controls

- **Auto-sync Filters**: Automatically synchronize filter changes with Maintenance
- **Sync Toggle**: Enable/disable synchronization with Maintenance page
- **Connection Status**: Real-time connection status indicator
- **Import Notifications**: Visual feedback when data is available from Maintenance

#### Enhanced Search

- **Imported Data Integration**: Search results include imported data from Maintenance
- **Sync-aware Export**: Export requests automatically sent to Maintenance
- **Batch Operation Queue**: Selected records can be queued for processing in Maintenance

## Technical Implementation

### Core Components

1. **usePageSync Hook** (`/src/hooks/usePageSync.ts`)
   - Generic synchronization hook for any page
   - Configurable sync options (filters, results, operations, status)
   - Real-time update subscriptions
   - Broadcast messaging system

2. **useMaintenanceDebtorSync Hook** (`/src/hooks/useMaintenanceDebtorSync.ts`)
   - Specialized hook for Maintenance ↔ Debtor Search synchronization
   - Bi-directional data flow management
   - Operation status tracking
   - Cross-page bridge functionality

3. **SyncContext** (`/src/contexts/SyncContext.tsx`)
   - Application-wide synchronization state
   - BroadcastChannel communication
   - User activity tracking
   - Offline/online state management

### Synchronization Architecture

```
┌─────────────────────┐    ┌─────────────────────────┐    ┌─────────────────────┐
│   Maintenance       │    │     SyncContext         │    │   Debtor Search     │
│   Page              │    │                         │    │   Page              │
│                     │    │  • BroadcastChannel     │    │                     │
│ • Import Operations │◄──►│  • State Management     │◄──►│ • Search Results    │
│ • Export Processing │    │  • Real-time Updates    │    │ • Filter Changes    │
│ • Batch Operations  │    │  • Cross-tab Sync       │    │ • Selected Records  │
│ • System Status     │    │                         │    │ • Export Requests   │
└─────────────────────┘    └─────────────────────────┘    └─────────────────────┘
```

### Data Synchronization Flow

1. **Filter Synchronization**:

   ```typescript
   // Auto-sync filter changes
   const handleFilterChange = (field: string, value: string) => {
     const newFilters = { ...filters, [field]: value };
     setFilters(newFilters);

     if (autoSyncFilters && syncEnabled) {
       syncFilters(newFilters, "to-maintenance");
     }
   };
   ```

2. **Search Result Sharing**:

   ```typescript
   // Sync search results to maintenance
   if (syncEnabled) {
     syncSearchResultsToMaintenance(resultsToUse, filters);
   }
   ```

3. **Batch Operation Queuing**:
   ```typescript
   // Queue selected records for batch processing
   if (syncEnabled && ["import", "export", "batch-update"].includes(action)) {
     syncSelectedDebtorsForBatch(selectedResults, action);
   }
   ```

## Usage Instructions

### For Maintenance Page Users

1. **Navigate to Synchronization Tab**:
   - Go to Maintenance page
   - Click on "Synchronization" tab
   - View connection status with Debtor Search page

2. **Monitor Cross-page Data**:
   - View available search results from Debtor Search
   - See selected debtors queued for operations
   - Track sync operation status

3. **Process Synchronized Data**:
   - Import operations automatically sync to Debtor Search
   - Export requests from Debtor Search appear in operations
   - Batch operations can be processed on selected debtors

### For Debtor Search Page Users

1. **Enable Synchronization**:
   - Toggle "Sync with Maintenance" switch
   - Optionally enable "Auto-sync Filters"
   - Check connection status in header

2. **Use Synchronized Features**:
   - Search results include imported data from Maintenance
   - Selected records can be sent for batch processing
   - Export requests are automatically sent to Maintenance
   - Filter changes can auto-sync to Maintenance

3. **Monitor Sync Status**:
   - Sync indicator shows when receiving updates
   - Notifications appear for imported data
   - Connection status visible in header

## Configuration Options

### Sync Settings

- **syncFilters**: Enable filter synchronization
- **syncResults**: Enable search result sharing
- **syncOperations**: Enable operation status sharing
- **syncStatus**: Enable system status sharing
- **realTimeUpdates**: Enable live updates
- **autoSyncFilters**: Automatically sync filter changes

### Notification Settings

- **showNotification**: Display toast notifications for sync events
- **broadcast**: Enable cross-tab broadcasting
- **persistent**: Persist sync state across sessions

## Benefits

1. **Improved Workflow**: Seamless data flow between maintenance and search operations
2. **Real-time Collaboration**: Multiple users can work on related tasks simultaneously
3. **Data Consistency**: Synchronized state ensures data accuracy across pages
4. **Enhanced Productivity**: Reduced manual data transfer and improved automation
5. **Better User Experience**: Visual feedback and automatic synchronization

## Future Enhancements

1. **Conflict Resolution**: Handle simultaneous edits from multiple users
2. **Offline Support**: Queue operations when offline and sync when online
3. **Advanced Filtering**: Sync complex filter configurations
4. **Audit Trail**: Track synchronization history and changes
5. **Custom Sync Rules**: User-configurable synchronization preferences

## Troubleshooting

### Common Issues

1. **Pages Not Connecting**:
   - Ensure both pages are open in the same browser
   - Check if BroadcastChannel is supported
   - Verify sync is enabled on both pages

2. **Data Not Syncing**:
   - Check sync toggle switches
   - Verify connection status
   - Look for error notifications

3. **Performance Issues**:
   - Disable auto-sync for large datasets
   - Use manual sync for better control
   - Check browser console for errors

### Debug Information

- Sync status is logged to browser console
- Connection status visible in page headers
- Operation history available in sync tabs
- Real-time indicators show active synchronization

## Technical Notes

- Uses BroadcastChannel API for cross-tab communication
- Fallback to localStorage for browsers without BroadcastChannel
- WebSocket simulation for server-side synchronization demo
- React hooks provide clean integration with existing components
- TypeScript interfaces ensure type safety for sync data
