import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ClientLayout } from '@/components/layout/ClientLayout';
import { ProviderLayout } from '@/components/layout/ProviderLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ProtectedRoute, AdminRoute } from '@/components/auth/ProtectedRoute';
import { AuthProvider } from '@/lib/auth';
import { HomePage } from '@/pages/public/HomePage';
import { CategoriesPage, CategoryDetailPage } from '@/pages/public/CategoriesPage';
import { SearchPage } from '@/pages/public/SearchPage';
import { ProfessionalProfilePage } from '@/pages/public/ProfessionalProfilePage';
import { NewRequestPage } from '@/pages/public/NewRequestPage';
import {
  AboutPage, BecomeProviderPage, ContactPage, HowItWorksPage,
  LegalPage, SubscriptionPlansPage,
} from '@/pages/public/InfoPages';
import { AuthCallbackPage, LoginPage, RegisterPage, ResetPasswordPage } from '@/pages/auth/AuthPages';
import {
  ClientDashboard, ClientRequests, ClientRequestDetail, ClientQuotes, ClientQuoteDetail,
  ClientFavorites, ClientMessages, ClientReviews, ClientProfile, ClientSettings,
  ClientNotifications, ClientHelp,
} from '@/pages/client/ClientPages';
import {
  ProviderDashboard, ProviderProfile, ProviderServices, ProviderRates, ProviderRequests,
  ProviderRequestDetail, ProviderQuotes, ProviderQuoteEditor, ProviderJobs, ProviderPortfolio,
  ProviderReviews, ProviderMessages, ProviderSubscription, ProviderStats, ProviderSettings,
} from '@/pages/provider/ProviderPages';
import {
  AdminDashboard, AdminUsers, AdminUserDetail, AdminProviders, AdminProviderDetail, AdminVerifications, AdminCategories,
  AdminLocations, AdminRequests, AdminDistribution, AdminQuotes, AdminJobs,
  AdminReviews, AdminReports, AdminNotifications, AdminContactMessages, AdminSubscriptions,
  AdminPayments, AdminSponsored, AdminSettings, AdminAudit,
} from '@/pages/admin/AdminPages';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="recherche" element={<SearchPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="categories/:slug" element={<CategoryDetailPage />} />
          <Route path="professionnels/:slug" element={<ProfessionalProfilePage />} />
          <Route path="comment-ca-marche" element={<HowItWorksPage />} />
          <Route path="devenir-prestataire" element={<BecomeProviderPage />} />
          <Route path="a-propos" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="abonnements" element={<SubscriptionPlansPage />} />
          <Route path="cgu" element={<LegalPage type="cgu" />} />
          <Route path="confidentialite" element={<LegalPage type="confidentialite" />} />
          <Route path="mentions-legales" element={<LegalPage type="mentions" />} />
          <Route element={<ProtectedRoute />}>
            <Route path="demande/nouvelle" element={<NewRequestPage />} />
          </Route>
        </Route>

        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="auth/callback" element={<AuthCallbackPage />} />

        <Route element={<ProtectedRoute />}>
        <Route path="client" element={<ClientLayout />}>
          <Route index element={<ClientDashboard />} />
          <Route path="demandes" element={<ClientRequests />} />
          <Route path="demandes/:id" element={<ClientRequestDetail />} />
          <Route path="devis" element={<ClientQuotes />} />
          <Route path="devis/:id" element={<ClientQuoteDetail />} />
          <Route path="favoris" element={<ClientFavorites />} />
          <Route path="messages" element={<ClientMessages />} />
          <Route path="avis" element={<ClientReviews />} />
          <Route path="profile" element={<ClientProfile />} />
          <Route path="settings" element={<ClientSettings />} />
          <Route path="notifications" element={<ClientNotifications />} />
          <Route path="aide" element={<ClientHelp />} />
        </Route>

        <Route path="provider" element={<ProviderLayout />}>
          <Route index element={<ProviderDashboard />} />
          <Route path="profile" element={<ProviderProfile />} />
          <Route path="services" element={<ProviderServices />} />
          <Route path="rates" element={<ProviderRates />} />
          <Route path="requests" element={<ProviderRequests />} />
          <Route path="requests/:id" element={<ProviderRequestDetail />} />
          <Route path="quotes" element={<ProviderQuotes />} />
          <Route path="quotes/new/:requestId" element={<ProviderQuoteEditor />} />
          <Route path="quotes/:id/edit" element={<ProviderQuoteEditor />} />
          <Route path="jobs" element={<ProviderJobs />} />
          <Route path="portfolio" element={<ProviderPortfolio />} />
          <Route path="reviews" element={<ProviderReviews />} />
          <Route path="messages" element={<ProviderMessages />} />
          <Route path="subscription" element={<ProviderSubscription />} />
          <Route path="stats" element={<ProviderStats />} />
          <Route path="settings" element={<ProviderSettings />} />
        </Route>

        </Route>

        <Route element={<AdminRoute />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="users/:id" element={<AdminUserDetail />} />
          <Route path="providers" element={<AdminProviders />} />
          <Route path="providers/:id" element={<AdminProviderDetail />} />
          <Route path="verifications" element={<AdminVerifications />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="locations" element={<AdminLocations />} />
          <Route path="requests" element={<AdminRequests />} />
          <Route path="distribution" element={<AdminDistribution />} />
          <Route path="quotes" element={<AdminQuotes />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="contact" element={<AdminContactMessages />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="sponsored" element={<AdminSponsored />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="audit" element={<AdminAudit />} />
        </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
