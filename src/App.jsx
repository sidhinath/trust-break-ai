import { Suspense } from 'react'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { AuthProvider, useAuth } from '@/lib/AuthContext'
import { pagesConfig } from './pages.config'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import AppErrorBoundary from '@/components/AppErrorBoundary'
import OnboardingLanding from '@/components/auth/OnboardingLanding'
import SplashScreen from '@/components/auth/SplashScreen'
import SignInModal from '@/components/auth/SignInModal'
import InstallBanner from '@/components/InstallBanner'
import { SkeletonCard } from "@/components/ui/skeleton"

const Router = HashRouter;

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <AppErrorBoundary key={mainPageKey} inline>
            <Suspense key={mainPageKey} fallback={<SkeletonCard className="h-[560px]" />}>
              <MainPage />
            </Suspense>
          </AppErrorBoundary>
        </LayoutWrapper>
      } />
      {/* Legacy hub links now land directly on a dedicated scanner. */}
      <Route path="/ScanHub" element={<Navigate to="/MessageScanner" replace />} />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <AppErrorBoundary key={path} inline>
                <Suspense key={path} fallback={<SkeletonCard className="h-[560px]" />}>
                  <Page />
                </Suspense>
              </AppErrorBoundary>
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

// Inner app — has access to AuthContext
function AppInner() {
  const {
    loading,
    hasSeenOnboarding,
    completeOnboarding,
    continueAsGuest,
    authModalOpen,
    authModalMode,
    closeAuthModal,
  } = useAuth();

  // Show splash while Supabase resolves session
  if (loading) {
    return <SplashScreen />;
  }

  // First-visit onboarding — shown until user signs in, signs up, or skips
  if (!hasSeenOnboarding) {
    return (
      <OnboardingLanding
        onComplete={completeOnboarding}
        onGuest={() => {
          continueAsGuest();
          completeOnboarding();
        }}
      />
    );
  }

  return (
    <>
      <Router>
        <AppRoutes />
      </Router>
      <Toaster />
      <InstallBanner topOffsetClass="top-16" />

      {/* Global auth modal — opened via useAuth().openSignIn() / openSignUp() from anywhere */}
      <SignInModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={closeAuthModal}
        onSuccess={closeAuthModal}
      />
    </>
  );
}

function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClientInstance}>
        <AuthProvider>
          <AppInner />
        </AuthProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  )
}

export default App


