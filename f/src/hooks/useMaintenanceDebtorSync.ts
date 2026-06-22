import { useCallback, useEffect, useState } from "react";
import { usePageSync } from "./usePageSync";
import { useToast } from "../components/ui/use-toast";

interface MaintenanceOperationStatus {
  operationId: string;
  type: "import" | "export" | "batch" | "payment" | "contact" | "expiry" | "os";
  status: "pending" | "running" | "completed" | "error";
  progress: number;
  message: string;
  affectedRecords?: number;
  timestamp: number;
}

interface DebtorSearchState {
  filters: any;
  results: any[];
  selectedRecords: string[];
  searchCriteria: any;
  lastSearchTime: number;
}

interface SyncBridge {
  // From Maintenance to Debtor Search
  importResults?: any[];
  batchOperationResults?: any[];
  systemStatus?: any;

  // From Debtor Search to Maintenance
  searchResults?: any[];
  selectedDebtors?: string[];
  exportRequests?: any[];
}

export const useMaintenanceDebtorSync = (
  pageType: "maintenance" | "debtor-search",
) => {
  const { toast } = useToast();

  // Configure sync for current page
  const maintenanceSync = usePageSync({
    pageId: "maintenance",
    syncFilters: true,
    syncResults: true,
    syncOperations: true,
    syncStatus: true,
    realTimeUpdates: true,
  });

  const debtorSync = usePageSync({
    pageId: "debtor-search",
    syncFilters: true,
    syncResults: true,
    syncOperations: false,
    syncStatus: true,
    realTimeUpdates: true,
  });

  const [operationStatus, setOperationStatus] = useState<
    MaintenanceOperationStatus[]
  >([]);
  const [crossPageBridge, setCrossPageBridge] = useState<SyncBridge>({});

  // Get appropriate sync based on page type
  const currentSync = pageType === "maintenance" ? maintenanceSync : debtorSync;
  const otherSync = pageType === "maintenance" ? debtorSync : maintenanceSync;
  const otherPageId =
    pageType === "maintenance" ? "debtor-search" : "maintenance";

  // Monitor cross-page data flow
  // useEffect(() => {
  //   const maintenanceData = maintenanceSync.getSyncedData("maintenance");
  //   const debtorData = debtorSync.getSyncedData("debtor-search");
  //
  //   const newBridge: SyncBridge = {};
  //
  //   // From maintenance to debtor search
  //   if (maintenanceData?.results) {
  //     newBridge.importResults = maintenanceData.results;
  //   }
  //   if (maintenanceData?.operations) {
  //     newBridge.batchOperationResults = maintenanceData.operations;
  //   }
  //   if (maintenanceData?.status) {
  //     newBridge.systemStatus = maintenanceData.status;
  //   }
  //
  //   // From debtor search to maintenance
  //   if (debtorData?.results) {
  //     newBridge.searchResults = debtorData.results;
  //   }
  //   if (debtorData?.filters?.selectedRecords) {
  //     newBridge.selectedDebtors = debtorData.filters.selectedRecords;
  //   }
  //
  //   setCrossPageBridge(newBridge);
  // }, [maintenanceSync, debtorSync]);

  // Sync imported data from maintenance to debtor search
  const syncImportedDataToSearch = useCallback(
    (importedData: any[], operationType: string) => {
      if (pageType !== "maintenance") return;

      const operation: MaintenanceOperationStatus = {
        operationId: `import-${Date.now()}`,
        type: operationType as any,
        status: "completed",
        progress: 100,
        message: `${operationType} import completed`,
        affectedRecords: importedData.length,
        timestamp: Date.now(),
      };

      setOperationStatus((prev) => [...prev, operation]);

      // Sync to debtor search
      debtorSync.batchSync(
        {
          results: importedData,
          status: { lastImport: operation },
        },
        {
          showNotification: true,
        },
      );

      toast({
        title: "Data Synchronized",
        description: `${importedData.length} records imported and synchronized to Debtor Search`,
      });
    },
    [pageType, debtorSync, toast],
  );

  // Sync search results to maintenance for export
  const syncSearchResultsToMaintenance = useCallback(
    (searchResults: any[], filters: any) => {
      if (pageType !== "debtor-search") return;

      maintenanceSync.batchSync(
        {
          results: searchResults,
          filters: filters,
          status: {
            lastSearchSync: Date.now(),
            recordCount: searchResults.length,
          },
        },
        {
          showNotification: true,
        },
      );

      toast({
        title: "Search Results Synchronized",
        description: `${searchResults.length} search results available for export in Maintenance`,
      });
    },
    [pageType, maintenanceSync, toast],
  );

  // Sync selected debtors for batch operations
  const syncSelectedDebtorsForBatch = useCallback(
    (selectedDebtors: string[], operation: string) => {
      if (pageType !== "debtor-search") return;

      maintenanceSync.syncOperations(
        [
          {
            operationId: `batch-${Date.now()}`,
            type: "batch",
            targetRecords: selectedDebtors,
            operation: operation,
            status: "pending",
            timestamp: Date.now(),
          },
        ],
        {
          showNotification: true,
        },
      );

      toast({
        title: "Batch Operation Queued",
        description: `${selectedDebtors.length} debtors queued for ${operation} in Maintenance`,
      });
    },
    [pageType, maintenanceSync, toast],
  );

  // Handle export request from debtor search
  const handleExportRequest = useCallback(
    (exportData: any[], format: string, filters?: any) => {
      if (pageType !== "debtor-search") return;

      const exportOperation = {
        operationId: `export-${Date.now()}`,
        type: "export" as const,
        status: "pending" as const,
        progress: 0,
        message: `Export ${exportData.length} records as ${format}`,
        affectedRecords: exportData.length,
        timestamp: Date.now(),
        exportData,
        format,
        filters,
      };

      maintenanceSync.syncOperations([exportOperation], {
        showNotification: true,
      });

      toast({
        title: "Export Request Sent",
        description: `Export request for ${exportData.length} records sent to Maintenance`,
      });
    },
    [pageType, maintenanceSync, toast],
  );

  // Update operation status
  const updateOperationStatus = useCallback(
    (operationId: string, updates: Partial<MaintenanceOperationStatus>) => {
      if (pageType !== "maintenance") return;

      setOperationStatus((prev) => {
        const updatedStatus = prev.map((op) =>
          op.operationId === operationId
            ? { ...op, ...updates, timestamp: Date.now() }
            : op,
        );
        // Broadcast status update with the latest state
        currentSync.syncStatus(
          {
            operationStatus: updatedStatus,
            lastUpdate: Date.now(),
          },
          {
            broadcast: true,
            showNotification:
              updates.status === "completed" || updates.status === "error",
          },
        );
        return updatedStatus;
      });
    },
    [pageType, currentSync],
  );

  // Get available operations from other page
  const getAvailableOperations = useCallback(() => {
    const otherPageData = currentSync.getSyncedData(otherPageId);
    return otherPageData?.operations || [];
  }, [currentSync, otherPageId]);

  // Get cross-page status
  const getCrossPageStatus = useCallback(() => {
    const otherPageData = currentSync.getSyncedData(otherPageId);
    return {
      isConnected: !!otherPageData,
      lastUpdate: otherPageData?.lastUpdated,
      hasData: !!(
        otherPageData?.results?.length || otherPageData?.operations?.length
      ),
      status: otherPageData?.status,
    };
  }, [currentSync, otherPageId]);

  // Sync filters between pages
  const syncFilters = useCallback(
    (filters: any, direction?: "to-maintenance" | "to-debtor-search") => {
      if (
        direction === "to-maintenance" ||
        (pageType === "debtor-search" && !direction)
      ) {
        maintenanceSync.syncFilters(filters, { showNotification: false });
      }
      if (
        direction === "to-debtor-search" ||
        (pageType === "maintenance" && !direction)
      ) {
        debtorSync.syncFilters(filters, { showNotification: false });
      }
    },
    [pageType, maintenanceSync, debtorSync],
  );

  // Auto-sync based on page activity
  const enableAutoSync = useCallback(
    (enabled: boolean) => {
      // This could be expanded to include automatic syncing based on various triggers
      if (enabled) {
        toast({
          title: "Auto-Sync Enabled",
          description: "Pages will automatically synchronize data",
        });
      }
    },
    [toast],
  );

  return {
    // Current page sync
    currentPageSync: currentSync,

    // Cross-page bridge data
    crossPageBridge,
    operationStatus,

    // Sync methods
    syncImportedDataToSearch,
    syncSearchResultsToMaintenance,
    syncSelectedDebtorsForBatch,
    handleExportRequest,
    syncFilters,

    // Operation management
    updateOperationStatus,
    getAvailableOperations,

    // Status methods
    getCrossPageStatus,
    enableAutoSync,

    // Utility
    pageType,
    isMaintenancePage: pageType === "maintenance",
    isDebtorSearchPage: pageType === "debtor-search",

    // Bridge data accessors
    getImportResults: () => crossPageBridge.importResults || [],
    getSearchResults: () => crossPageBridge.searchResults || [],
    getSelectedDebtors: () => crossPageBridge.selectedDebtors || [],
    getSystemStatus: () => crossPageBridge.systemStatus,
  };
};

export default useMaintenanceDebtorSync;
