import React from 'react';
import Layout from './components/Layout';
import { CyberStateProvider } from './context/CyberStateContext';
import { NotificationProvider } from './context/NotificationContext';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    // AuthProvider is outermost — RBAC is available to all descendant contexts
    <AuthProvider>
      <NotificationProvider>
        <CyberStateProvider>
          <Layout />
        </CyberStateProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
