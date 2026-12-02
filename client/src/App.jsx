import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import { ThemeProvider } from './context/ThemeContext';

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

  // Si no ha iniciado sesión, es obligatorio autenticarse
  if (!currentUser) {
    return (
      <ThemeProvider>
        <Auth onLoginSuccess={(user) => setCurrentUser(user)} />
      </ThemeProvider>
    );
  }

  // Una vez autenticado, accede al sistema completo
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <Dashboard currentUser={currentUser} onLogout={handleLogout} />
      </div>
    </ThemeProvider>
  );
}

export default App;
