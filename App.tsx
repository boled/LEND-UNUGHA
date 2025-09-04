import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import LandingPage from './components/LandingPage';
import RegistrationPage from './components/RegistrationPage';

const AppContent: React.FC = () => {
    const { isAuthenticated, isLoading } = useAuth();
    const [view, setView] = useState<'landing' | 'login' | 'register'>('landing');

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100 text-gray-600">
                Memuat aplikasi...
            </div>
        );
    }

    if (isAuthenticated) {
        return <Dashboard />;
    }

    if (view === 'login') {
        return <LoginPage onNavigateToHome={() => setView('landing')} />;
    }
    
    if (view === 'register') {
        return <RegistrationPage onNavigateToLogin={() => setView('login')} onNavigateToHome={() => setView('landing')} />;
    }

    return <LandingPage onNavigateToLogin={() => setView('login')} onNavigateToRegister={() => setView('register')} />;
};

function App() {
  return (
    <AuthProvider>
        <div className="min-h-screen bg-background text-foreground font-sans">
            <AppContent />
        </div>
    </AuthProvider>
  );
}

export default App;