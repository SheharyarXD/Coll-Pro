import React from "react";
import { useOptionalHardCollectionContext } from "../contexts/HardCollectionContext";
// import { HardCollectionHeader } from './Header/HardCollectionHeader';
import { HardCollectionDialogs } from "@/components/Dialogs/HardCollectionDialogs";
import { HardCollectionTabs } from "@/components/Tabs/HardCollectionTabs";
import { ErrorDisplay } from "./Common/ErrorDisplay";
import { LoadingSpinner } from "./Common/LoadingSpinner";

/**
 * Main layout component for the Hard Collection system
 *
 * This component orchestrates the overall layout and handles
 * loading and error states for the entire application.
 */
export const HardCollectionLayout: React.FC = () => {
  const context = useOptionalHardCollectionContext();

  if (!context) {
    return <LoadingSpinner message="Hard collection module initializing..." />;
  }

  const { loading, error, loadData } = context;

  if (loading) {
    return <LoadingSpinner message="Ma'lumotlar yuklanmoqda..." />;
  }

  if (error) {
    return <ErrorDisplay error={error} onRetry={loadData} />;
  }

  return (
    <div className="min-h-screen bg-card">
      {/* Header removed as per user request */}
      {/* <HardCollectionHeader /> */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <HardCollectionTabs />
      </main>

      <HardCollectionDialogs />
    </div>
  );
};
