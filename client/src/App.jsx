import { AuthenticateWithRedirectCallback } from '@clerk/react';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import styled from 'styled-components';
import { ThemeProvider } from './components/theme-provider';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { AdminProvider } from './contexts/AdminContext';
import AdminToolbar from './components/Admin/AdminToolbar';
const SettingsPage = React.lazy(() => import('./pages/SettingsPage'));
const HomePageClean = React.lazy(() => import('./pages/HomePageClean'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const SignupPage = React.lazy(() => import('./pages/SignupPage'));
const ForgotPasswordPage = React.lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = React.lazy(() => import('./pages/ResetPasswordPage'));
const SupportPageNew = React.lazy(() => import('./pages/SupportPageNew'));
const AccountPageSimple = React.lazy(() => import('./pages/AccountPageSimple'));
const SuccessPage = React.lazy(() => import('./pages/SuccessPage'));
const UserGuidePage = React.lazy(() => import('./pages/UserGuidePageNew'));
const CommunityPage = React.lazy(() => import('./pages/CommunityPage'));
const SecurityPage = React.lazy(() => import('./pages/SecurityPage'));
const IntegrationsPage = React.lazy(() => import('./pages/IntegrationsPage'));
const AboutPageNew = React.lazy(() => import('./pages/AboutPageNew'));
const PrivacyPage = React.lazy(() => import('./pages/PrivacyPage'));
const ContactPage = React.lazy(() => import('./pages/ContactPage'));
const FeaturesPage = React.lazy(() => import('./pages/FeaturesPage'));
const PricingPage = React.lazy(() => import('./pages/PricingPage'));
const StatusPageNew = React.lazy(() => import('./pages/StatusPageNew'));
const CareersPageNew = React.lazy(() => import('./pages/CareersPageNew'));
const SchedulerPageNew = React.lazy(() => import('./pages/SchedulerPageNew'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const TermsPage = React.lazy(() => import('./pages/TermsPage'));
const CookiesPage = React.lazy(() => import('./pages/CookiesPage'));
const LegalPage = React.lazy(() => import('./pages/LegalPage'));
const DemoEntryPage = React.lazy(() => import('./pages/DemoEntryPage'));
const MeetingRoomPage = React.lazy(() => import('./pages/MeetingRoomPage'));
const ChangelogPage = React.lazy(() => import('./pages/ChangelogPage'));
const BlogPage = React.lazy(() => import('./pages/BlogPage'));
const PartnersPage = React.lazy(() => import('./pages/PartnersPage'));
const DocsPage = React.lazy(() => import('./pages/DocsPage'));
const DeveloperPage = React.lazy(() => import('./pages/DeveloperPageV2.jsx'));
import AIChatbot from './components/AIChatbot';
import { useNotifications } from './components/Notification';
import ScrollToTop from './components/ScrollToTop';
import BackToTopButton from './components/BackToTopButton';
import { CookieConsentProvider } from './contexts/CookieConsentContext';
import { CookieBanner } from './components/ui/CookieBanner';

const AppContainer = styled.div`
  min-height: 100vh;
  background-color: #f8fafc;
`;

function App() {
  const { addNotification, NotificationProvider } = useNotifications();

  React.useEffect(() => {
    const handleNotify = (e) => {
      addNotification({
        type: e.detail.type || 'info',
        title: e.detail.title || 'Notification',
        message: e.detail.message,
        duration: e.detail.duration || 5000,
      });
    };
    window.addEventListener('app-notify', handleNotify);
    return () => window.removeEventListener('app-notify', handleNotify);
  }, [addNotification]);

  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <CookieConsentProvider>
        <LanguageProvider>
          <AppContainer>
            <Router
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <ScrollToTop />
              <AuthProvider>
                <AdminProvider>
                  <AdminToolbar />
                  <main id="main-content" tabIndex="-1">
                    <React.Suspense
                      fallback={
                        <div
                          role="status"
                          aria-live="polite"
                          style={{
                            minHeight: '60vh',
                            display: 'grid',
                            placeItems: 'center',
                            color: '#475569',
                          }}
                        >
                          Chargement…
                        </div>
                      }
                    >
                      <Routes>
                        <Route
                          path="/sso-callback"
                          element={
                            <AuthenticateWithRedirectCallback signUpForceRedirectUrl="/signup" />
                          }
                        />

                        <Route path="/" element={<HomePageClean />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/signup" element={<SignupPage />} />
                        <Route path="/register" element={<Navigate to="/signup" replace />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route
                          path="/room/:roomId"
                          element={<Navigate to="/dashboard" replace />}
                        />
                        <Route path="/meeting/:roomId" element={<MeetingRoomPage />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/support" element={<SupportPageNew />} />
                        <Route path="/account" element={<AccountPageSimple />} />
                        <Route path="/checkout" element={<Navigate to="/pricing" replace />} />
                        <Route path="/success" element={<SuccessPage />} />
                        <Route path="/user-guide" element={<UserGuidePage />} />
                        <Route path="/community" element={<CommunityPage />} />
                        <Route path="/security" element={<SecurityPage />} />
                        <Route path="/integrations" element={<IntegrationsPage />} />
                        <Route path="/about" element={<AboutPageNew />} />
                        <Route path="/pricing" element={<PricingPage />} />
                        <Route path="/privacy" element={<PrivacyPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/features" element={<FeaturesPage />} />
                        <Route path="/developer" element={<DeveloperPage />} />
                        <Route path="/dashboard" element={<AccountPageSimple />} />
                        <Route path="/status" element={<StatusPageNew />} />
                        <Route path="/careers" element={<CareersPageNew />} />
                        <Route path="/scheduler" element={<SchedulerPageNew />} />
                        <Route path="/terms" element={<TermsPage />} />
                        <Route path="/cookies" element={<CookiesPage />} />
                        <Route path="/legal" element={<LegalPage />} />
                        <Route
                          path="/mentions-legales"
                          element={<Navigate to="/legal" replace />}
                        />
                        <Route path="/demo" element={<DemoEntryPage />} />
                        <Route path="/changelog" element={<ChangelogPage />} />
                        <Route path="/blog" element={<BlogPage />} />
                        <Route path="/partners" element={<PartnersPage />} />
                        <Route path="/docs" element={<DocsPage />} />
                      </Routes>
                    </React.Suspense>
                  </main>
                  <AIChatbot />
                  <BackToTopButton />
                </AdminProvider>
              </AuthProvider>
            </Router>
            <NotificationProvider />
            <CookieBanner />
          </AppContainer>
        </LanguageProvider>
      </CookieConsentProvider>
    </ThemeProvider>
  );
}

export default App;
