import React from "react";
import { HardCollectionProvider } from "@/contexts/HardCollectionContext";
import { HardCollectionLayout } from "@/components/HardCollectionLayout";

/**
 * Professional Hard Collection Management System
 *
 * This is the main entry point for the Hard Collection module.
 * It provides a comprehensive debt collection management interface
 * with advanced features for professional use.
 *
 * Features:
 * - Case management with advanced filtering
 * - Predictive dialing system
 * - Field visit management
 * - Real-time call quality monitoring
 * - Mobile synchronization
 * - Multi-language support
 * - Professional analytics and reporting
 */
const HardCollectionPage: React.FC = () => {
  return (
    <HardCollectionProvider>
      <HardCollectionLayout />
    </HardCollectionProvider>
  );
};

export default HardCollectionPage;
