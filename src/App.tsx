import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicRoute, UserRoute, AuthRoute, AdminRoute } from './components/layout/RouteGuards';
import LandingPage from './routes/public/LandingPage';
import PricingPage from './routes/public/PricingPage';
import LoginPage from './routes/public/LoginPage';
import SignupPage from './routes/public/SignupPage';
import CollectionsPage from './routes/public/CollectionsPage';
import DownloadPage from './routes/public/DownloadPage';
import ActivatePage from './routes/public/ActivatePage';
import SupportPage from './routes/public/SupportPage';
import PrivacyPage from './routes/public/PrivacyPage';
import TermsPage from './routes/public/TermsPage';
import ProfilesPage from './routes/user/ProfilesPage';
import AddonsUpstreamsPage from './routes/admin/AddonsUpstreamsPage';
import CloudPage from './routes/cloud/CloudPage';
import AuthConfirmPage from './routes/public/AuthConfirmPage';
import CatalogSourcesPage from './routes/admin/CatalogSourcesPage';
import MyCollectionsPage from './routes/user/MyCollectionsPage';
import MyWidgetsPage from './routes/user/MyWidgetsPage';
import BillingPage from './routes/user/BillingPage';
import MediaServersPage from './routes/user/MediaServersPage';
import CatalogPage from './routes/admin/CatalogPage';
import HomePresetsPage from './routes/admin/HomePresetsPage';
import UsersPage from './routes/admin/UsersPage';
import InvitesPage from './routes/admin/InvitesPage';
import SupportRequestsPage from './routes/admin/SupportRequestsPage';
import CardGeneratorPage from './routes/tools/CardGeneratorPage';
import { ErrorBoundary } from './components/layout/ErrorBoundary';

// cloud.trymoonlit.app serves only the Moonlit Cloud connect page, on every path.
const isCloudHost = typeof window !== 'undefined' && window.location.hostname.startsWith('cloud.');

export default function App() {
  if (isCloudHost) {
    return (
      <AuthProvider>
        <ErrorBoundary>
          <CloudPage />
        </ErrorBoundary>
      </AuthProvider>
    );
  }
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PublicRoute><PricingPage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
          <Route path="/catalog" element={<CollectionsPage />} />
          <Route path="/download" element={<DownloadPage />} />
          <Route path="/cloud" element={<CloudPage />} />
          <Route path="/auth/confirm" element={<AuthConfirmPage />} />
          <Route path="/activate" element={<ActivatePage />} />
          <Route path="/contact" element={<SupportPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* User */}
          <Route path="/profiles" element={<UserRoute><ProfilesPage /></UserRoute>} />
          <Route path="/addons" element={<Navigate to="/profiles" replace />} />
          <Route path="/my-collections" element={<UserRoute><MyCollectionsPage /></UserRoute>} />
          <Route path="/my-widgets" element={<UserRoute><MyWidgetsPage /></UserRoute>} />
          <Route path="/billing" element={<AuthRoute><BillingPage /></AuthRoute>} />
          <Route path="/media-servers" element={<UserRoute><MediaServersPage /></UserRoute>} />

          {/* Admin */}
          {/* Home Layout was removed — its unprotected tab-visibility checkboxes let one
              widget end up shared across Home/Movies/Series. Widgets (below) replaces it. */}
          <Route path="/admin/home" element={<Navigate to="/admin/home-presets" replace />} />
          <Route path="/admin/home-presets" element={<AdminRoute><HomePresetsPage /></AdminRoute>} />
          <Route path="/admin/catalog" element={<AdminRoute><CatalogPage /></AdminRoute>} />
          <Route path="/admin/sources" element={<AdminRoute><CatalogSourcesPage /></AdminRoute>} />
          <Route path="/admin/addons" element={<AdminRoute><AddonsUpstreamsPage /></AdminRoute>} />
          <Route path="/admin/templates" element={<Navigate to="/admin/home-presets" replace />} />
          <Route path="/admin/users" element={<AdminRoute><UsersPage /></AdminRoute>} />
          <Route path="/admin/invites" element={<AdminRoute><InvitesPage /></AdminRoute>} />
          <Route path="/admin/support" element={<AdminRoute><SupportRequestsPage /></AdminRoute>} />
          <Route path="/admin/tab-visibility" element={<Navigate to="/admin/home-presets" replace />} />

          <Route path="/tools/card-generator" element={<CardGeneratorPage />} />
          <Route path="*" element={<div className="min-h-screen bg-bg flex items-center justify-center"><p className="text-muted">Page not found</p></div>} />
        </Routes>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
