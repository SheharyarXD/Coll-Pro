import "@/styles/animated-ui.css";
import { AnimatePresence, motion } from "framer-motion";
import React, { Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import ActiveCallsView from "./components/ActiveCallsView";
import DashboardPage from "./components/DashboardPage";
import DebtorAdvancedSearch from "./components/DebtorAdvancedSearch";
import DebtorDetails from "./components/DebtorDetails";
import DebtorSearchView from "./components/DebtorSearchView";
import Home from "./components/home";
import MessagesView from "./components/MessagesView";
import OptOutManagement from "./components/OptOutManagement";
import SMSSettings from "./components/SMSSettings";
import StaffWorkloadManager from "./components/StaffWorkloadManager";
import StatusPage from "./components/StatusPage";
import UsersPage from "./components/UsersPage";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { PhoneDialerProvider } from "./contexts/PhoneDialerContext";
import { PredictiveSettingsProvider } from "./contexts/PredictiveSettingsContext";
import { PromiseToPayProvider } from "./contexts/PromiseToPayContext";
import { SyncProvider } from "./contexts/SyncContext";
import { User } from "./types/user";

import AddSimple from "./components/AddSimple";
import ComposeMessage from "./components/ComposeMessage";
import LegalManagementSystem from "./components/LegalManagementSystem";
import SMSReport from "./components/SMSReport";

import AccessLevelPage from "./components/AccessLevelPage"; // Import AccessLevelPage
import AccountManagementAIAssistantSettings from "./components/AccountManagementAIAssistantSettings";
import AddBatch from "./components/AddBatch";
import AllCallRecording from "./components/AllCallRecording";
import DialerPageView from "./components/DialerPageView";
import ErrorBoundary from "./components/ErrorBoundary";
import ExportData from "./components/ExportData";
import HardCollectionPage from "./components/HardCollectionPage";
import ImportContact from "./components/ImportContact";
import ImportNewExpiry from "./components/ImportNewExpiry";
import ImportNewOS from "./components/ImportNewOS";
import ImportPayment from "./components/ImportPayment";
import Layout from "./components/Layout"; // Import the new Layout component
import LoadingPage from "./components/LoadingSpinner";
import LoginPage from "./components/LoginPage";
import MaintenancePage from "./components/MaintenancePage";
import PaymentHistory from "./components/PaymentHistory";
import PredictiveDialerSettings from "./components/PredictiveDialerSettings";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ReportsOverview } from "./components/ReportsOverview";
import SystemLogs from "./components/SystemLogs";
import SystemSettings from "./components/SystemSettings";
import TeamManagementPage from "./components/TeamManagementPage";
import { Toaster } from "./components/ui/toaster";
import { SharedJobSheetPage } from "./pages/SharedJobSheetPage";

// Import individual report components
import AnimatedBackground from "@/components/AnimatedBackground.tsx";
import { SocketProvider } from "@/contexts/SocketContext.tsx";
import { AccountRecoverySummary } from "./components/AccountRecoverySummary";
import BackCallsSettingPage from "./components/BackCallsSettingPage";
import { CallsGradeReport } from "./components/CallsGradeReport";
import { CollectorPerformanceReport } from "./components/CollectorPerformanceReport";
import CustomerRecords from "./components/CustomerRecords";
import { DailyActivityReport } from "./components/DailyActivityReport";
import DataOperatorBucketReport from "./components/DataOperatorBucketReport";
import FinancialSummaryReport from "./components/FinancialSummaryReport";
import GradeReport from "./components/GradeReport";
import RevenueAnalytics from "./components/RevenueAnalytics";
import SettingPage from "./components/SettingPage";
import TeamPerformance from "./components/TeamPerformance";

// new

// import { WebphoneProvider } from "./contexts/WebphoneContext";
// import { SeasonalThemeProvider } from "./contexts/SeasonalThemeContext";
// import { SeasonalColorProvider } from "./components/SeasonalColorProvider";
// import CombinedDocumentSystem from "./components/CombinedDocumentSystem";
// import CaseDetails from "./components/HardCollectionPage/components/CaseDetails";
// import { HardCollectionProvider } from "./components/HardCollectionPage/context/HardCollectionContext";
// import WebphoneSettingsPage from "./components/WebphoneSettingsPage";
// import AccountManagementAIAssistantSettings from "./components/AccountManagementAIAssistantSettings";
// import DialerControlCenter from "./components/DialerControlCenter";
// import PredictiveDemo from "./components/PredictiveDemo";
// import CustomerBehavior from "./components/CustomerBehavior";
import CallLogPage from "./components/CallLogPage";
import { CreditAnalyticsDashboard } from "./components/CreditAnalyticsDashboard";
// import CallAnalyticsPage from "./components/CallAnalyticsPage";
// import CallDetailsPage from "./components/CallDetailsPage";
// import AgentPerformancePage from "./components/AgentPerformancePage";
// import CallQualityAnalysisPage from "./components/CallQualityAnalysisPage";
// import CallRecordingsLibraryPage from "./components/CallRecordingsLibraryPage";
// import CustomerHistoryPage from "./components/CustomerHistoryPage";
// import BulkOperationsPage from "./components/BulkOperationsPage";
import CallControlPage from "@/components/CallControlPage.tsx";
import IdleHandler from "@/components/IdleHandler.tsx";
import SkipTracePage from "@/components/SkipTracePage.tsx";
import { AppProvider } from "@/contexts/AppContext.tsx";
import ReportCallsOverviewPage from "./components/ReportCallsOverviewPage";
import AuditLogs from "./components/AuditLogs";
import ScriptsPage from "./components/ScriptsPage";

// Mock user data for development
const mockUser: User = {
    id: "user-001",
    name: "John Doe",
    role: "director",
    role_slug: "director",
    roleId: "1",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
    ext: "101",
    status: "active",
    liveStatus: "Available",
    callsToday: 15,
    callsThisWeek: 75,
    callSuccessRate: 85,
    avgCallDuration: 3.5,
    targetAchievement: 90,
    amountCollected: 15000,
    callsMade: 20,
    ptpRate: 75,
    lastLogin: new Date().toISOString(),
    staffNo: "STF001",
    icNumber: "123456789012",
    dateOfBirth: new Date("1985-01-15"),
    emergencyContactName: "Jane Doe",
    emergencyContactNumber: "987654321",
    gender: "Male",
    officerType: "Senior",
    designation: "Director",
    legalCode: "LC001",
    contact: "john.doe@example.com",
    accessLevel: "Admin",
    login: "john.doe",
    password: "password123",
    client: ["Client A", "Client B"],
    branchId: "branch-001",
    managerIds: [],
    subordinateIds: ["user-002", "user-003"],
    kpi_0_30: 2,
    kpi_31_60: 10,
    kpi_61_90: 40,
    departmentId: '1'
};

function AppContent() {
    const location = useLocation();
    const { user, login, isAuthenticated, isLoading } = useAuth();

  // Enable dark mode by default for professional glassmorphism design
    React.useEffect(() => {
    if (isAuthenticated) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isAuthenticated]);

    if (isLoading) {
        return <LoadingPage text="Loading application..." />;
    }

    const isPublicShareRoute = location.pathname.startsWith("/share/");
    if (isPublicShareRoute) {
        return (
            <Suspense fallback={<LoadingPage text="Loading page..." />}>
                <Routes location={location}>
                    <Route
                        path="/share/:token"
                        element={
                            <ErrorBoundary>
                                <SharedJobSheetPage />
                            </ErrorBoundary>
                        }
                    />
                </Routes>
            </Suspense>
        );
    }

    // if (!isAuthenticated) {
    //     return <LoginPage onLogin={login} />;
    // }
    if (!isAuthenticated) {
        return<>
        <AnimatedBackground />
         <LoginPage onLogin={login} />;
        </>
    }

    const currentUser = user || mockUser;

    return (
    <>
        <IdleHandler />
        <AnimatedBackground />
        <Layout currentUser={currentUser}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                >
                    <Suspense fallback={<LoadingPage text="Loading page..." />}>
                        <Routes location={location}>
                            <Route path="/" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <Home currentUser={currentUser} />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/dashboard" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DashboardPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/status" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <StatusPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/debtor-search" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DebtorSearchView />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/debtor-search-view" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DebtorSearchView />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/debtor-advanced-search" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DebtorAdvancedSearch onViewDebtorDetails={(debtor) => console.log('View debtor:', debtor)} />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/debtor-details" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DebtorDetails />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/account-management-ai-assistant-settings" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <AccountManagementAIAssistantSettings />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/sms-settings" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <SMSSettings />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/messages-view" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <MessagesView />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/active-calls-view" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ActiveCallsView />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/debtor-details/:debtorId" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DebtorDetails />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/opt-out-management" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <OptOutManagement />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/users-page" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>

                                        <UsersPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/sms-report" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <SMSReport />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/compose-message" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ComposeMessage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/add-simple" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <AddSimple />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/legal" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <LegalManagementSystem />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            {/* Legacy routes redirected to unified legal system */}
                            <Route path="/legal-documentation" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <LegalManagementSystem />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/case-management" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <LegalManagementSystem />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/legal-cases-documentation" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <LegalManagementSystem />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            {/*<Route path="/document-system" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <CombinedDocumentSystem />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            <Route path="/all-call-recording" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <AllCallRecording />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                                <Route path="/script-management" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ScriptsPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/team-management" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <TeamManagementPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/hard-collection" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <HardCollectionPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            {/* <Route path="/hard-collection/case/:caseId" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <HardCollectionProvider>
                                            <CaseDetails />
                                        </HardCollectionProvider>
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />*/}
                            <Route path="/skip-trace" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <SkipTracePage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/add-batch" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <AddBatch />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/import-payment" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ImportPayment />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/import-contact" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ImportContact />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/import-new-expiry" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ImportNewExpiry />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/import-new-os" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ImportNewOS />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/export-data" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ExportData />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/system-logs" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <SystemLogs />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/reports-overview" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ReportsOverview />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/staff-workload" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <StaffWorkloadManager />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/access-level-page" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <AccessLevelPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/maintenance" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <MaintenancePage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/settings" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <SettingPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/system-settings" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <SystemSettings />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            {/*<Route path="/webphone-settings" element={*/}
                            {/*    <ProtectedRoute>*/}
                            {/*      <ErrorBoundary>*/}
                            {/*        <WebphoneSettingsPage />*/}
                            {/*      </ErrorBoundary>*/}
                            {/*    </ProtectedRoute>*/}
                            {/*  } />*/}
                            <Route path="/back-calls-settings" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <BackCallsSettingPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/account-management-ai-assistant" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <AccountManagementAIAssistantSettings />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/dialer-page" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DialerPageView />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />

                            {/*<Route path="/dialer-control-center" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <DialerControlCenter />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            <Route path="/predictive-dialer-settings" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <PredictiveDialerSettings />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            {/*<Route path="/predictive-demo" element={*/}
                            {/*    <ProtectedRoute>*/}
                            {/*      <ErrorBoundary>*/}
                            {/*        <PredictiveDemo />*/}
                            {/*      </ErrorBoundary>*/}
                            {/*    </ProtectedRoute>*/}
                            {/*  } />*/}
                            <Route path="/payment-history" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <PaymentHistory />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/call-log" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <CallLogPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/call-control" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <CallControlPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            {/*<Route path="/call-analytics" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <CallAnalyticsPage />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            {/*<Route path="/call-details" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <CallDetailsPage />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            {/*<Route path="/agent-performance" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <AgentPerformancePage />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            {/*<Route path="/call-quality" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <CallQualityAnalysisPage />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            {/*<Route path="/call-recordings" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <CallRecordingsLibraryPage />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            {/*<Route path="/customer-history" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <CustomerHistoryPage />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            {/*<Route path="/bulk-operations" element={*/}
                            {/*  <ProtectedRoute>*/}
                            {/*    <ErrorBoundary>*/}
                            {/*      <BulkOperationsPage />*/}
                            {/*    </ErrorBoundary>*/}
                            {/*  </ProtectedRoute>*/}
                            {/*} />*/}
                            <Route path="/report-calls-overview" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <ReportCallsOverviewPage />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />

                            {/* Individual Report Routes */}
                            <Route path="/financial-summary" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <FinancialSummaryReport />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/recovery-summary" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <AccountRecoverySummary />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/revenue-analytics" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <RevenueAnalytics />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/collector-performance" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <CollectorPerformanceReport />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/daily-activity" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DailyActivityReport />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/team-performance" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <TeamPerformance />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/grade-report" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <GradeReport />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/calls-grade" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <CallsGradeReport />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/data-operator-bucket" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <DataOperatorBucketReport />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/promise-to-pay-dashboard" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <StaffWorkloadManager />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            <Route path="/promise-to-pay" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <StaffWorkloadManager />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                            {/*<Route path="/customer-behavior" element={*/}
                            {/*    <ProtectedRoute>*/}
                            {/*      <ErrorBoundary>*/}
                            {/*        <CustomerBehavior />*/}
                            {/*      </ErrorBoundary>*/}
                            {/*    </ProtectedRoute>*/}
                            {/*  } />*/}
                            <Route path="/customer-records" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <CustomerRecords />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />

                            <Route path="/credit-analytics" element={
                                <ProtectedRoute>
                                    <ErrorBoundary>
                                        <CreditAnalyticsDashboard />
                                    </ErrorBoundary>
                                </ProtectedRoute>
                            } />
                        <Route path="/audit-logs" element={
                            <ProtectedRoute>
        <ErrorBoundary>
            <AuditLogs />
        </ErrorBoundary>
    </ProtectedRoute>
} />
</Routes>

                    </Suspense>
                </motion.div>
            </AnimatePresence>
        </Layout>
    </>
    );
}

function App() {
    return (
        // <SeasonalThemeProvider>
        //   <SeasonalColorProvider>
            <LanguageProvider>
                <SyncProvider userId="current-user" userName="Current User">
                    <SocketProvider>
                        <AuthProvider>
                            <AppProvider>
                                <PredictiveSettingsProvider>
                                    <PhoneDialerProvider>
                                        <PromiseToPayProvider>
                                            <AppContent />
                                            <Toaster />
                                        </PromiseToPayProvider>
                                    </PhoneDialerProvider>
                                </PredictiveSettingsProvider>
                            </AppProvider>
                        </AuthProvider>

                    </SocketProvider>
                </SyncProvider>
            </LanguageProvider>
        //   </SeasonalColorProvider>
        // </SeasonalThemeProvider>
    );
}

export default App;