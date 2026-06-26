import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/hooks/useAuth';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppShell } from '@/components/layout/AppShell';

import LoginPage           from '@/pages/LoginPage';
import DashboardPage       from '@/pages/DashboardPage';
import DirectoryPage       from '@/pages/DirectoryPage';
import BusinessProfilePage from '@/pages/BusinessProfilePage';
import RFQPage             from '@/pages/RFQPage';
import MIPEPage            from '@/pages/MIPEPage';
import OpportunitiesPage   from '@/pages/OpportunitiesPage';
import NetworkPage         from '@/pages/NetworkPage';
import InfoPage            from '@/pages/InfoPage';
import EventsPage          from '@/pages/EventsPage';
import AnalyticsPage       from '@/pages/AnalyticsPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60_000 } },
});

function ProtectedRoutes() {
  return (
    <RequireAuth>
      <AppShell>
        <Routes>
          <Route index                  element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"       element={<DashboardPage />} />
          <Route path="directory"       element={<DirectoryPage />} />
          <Route path="business/:id"    element={<BusinessProfilePage />} />
          <Route path="rfq"             element={<RFQPage />} />
          <Route path="rfq/:id"         element={<RFQPage />} />
          <Route path="mipe"            element={<MIPEPage />} />
          <Route path="mipe/:id"        element={<MIPEPage />} />
          <Route path="opportunities"   element={<OpportunitiesPage />} />
          <Route path="network"         element={<NetworkPage />} />
          <Route path="info"            element={<InfoPage />} />
          <Route path="events"          element={<EventsPage />} />
          <Route path="analytics"       element={<AnalyticsPage />} />
          {/* Admin routes re-use AnalyticsPage / DirectoryPage for now */}
          <Route path="admin/*"         element={<AnalyticsPage />} />
          <Route path="*"               element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AppShell>
    </RequireAuth>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<LoginPage />} />
            <Route path="/*"        element={<ProtectedRoutes />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
