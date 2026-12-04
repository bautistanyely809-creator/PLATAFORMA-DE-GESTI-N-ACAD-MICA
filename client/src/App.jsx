import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/ui/ToastContext';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('edunova_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('edunova_current_user');
    setCurrentUser(null);
  };

  useEffect(() => {
    const onUnauthorized = () => handleLogout();
    window.addEventListener('edunova:unauthorized', onUnauthorized);
    return () => window.removeEventListener('edunova:unauthorized', onUnauthorized);
  }, []);

  return (
    <ThemeProvider>
      <ToastProvider>
        {!currentUser ? (
          <Auth onLoginSuccess={(user) => setCurrentUser(user)} />
        ) : (
          <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <Dashboard currentUser={currentUser} onLogout={handleLogout} />
          </div>
        )}
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
