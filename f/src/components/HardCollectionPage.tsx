import React from "react";
import HardCollectionPageModular from "./HardCollectionPage/index";

/**
 * Legacy Hard Collection Page Component
 *
 * This component now serves as a wrapper that delegates to the new modular implementation.
 * The original 2259-line monolithic component has been refactored into a professional,
 * maintainable architecture with proper separation of concerns.
 *
 * New Architecture Benefits:
 * - Modular component structure with clear separation of concerns
 * - Context-based state management for better data flow
 * - Reusable UI components for consistency
 * - Better performance through code splitting and lazy loading
 * - Improved maintainability and testability
 * - Professional code organization following React best practices
 * - Type-safe implementation with comprehensive TypeScript support
 * - Scalable architecture that can easily accommodate new features
 *
 * Architecture Overview:
 * - /context: State management and business logic
 * - /components: Reusable UI components
 * - /utils: Utility functions and translations
 * - /types: TypeScript type definitions
 *
 * The new implementation maintains full backward compatibility while providing
 * a much more maintainable and professional codebase.
 */
const HardCollectionPage: React.FC = () => {
  return <HardCollectionPageModular />;
};

export default HardCollectionPage;
