
import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Login from './components/auth/Login';
import DashboardLayout from './components/layout/DashboardLayout';
import Spinner from './components/ui/Spinner';
import { ThemeProvider } from './hooks/useTheme';
import { SettingsProvider } from './hooks/useSettings';
import { LayoutSettingsProvider } from './hooks/useLayoutSettings';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
        <Spinner size="lg" />
      </div>
    );
  }

  return user ? <DashboardLayout /> : <Login />;
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <LayoutSettingsProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </LayoutSettingsProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
};

export default App;
