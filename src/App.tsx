import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { UserManagement } from './pages/UserManagement';
import { ProductManagement } from './pages/ProductManagement';
import { QuotationManagement } from './pages/QuotationManagement';
import { OrderManagement } from './pages/OrderManagement';
import { InvoiceManagement } from './pages/InvoiceManagement';
import { ContactLogs } from './pages/ContactLogs';
import { Login } from './pages/Login';
import { AuthContext, useAuthProvider } from './hooks/useAuth';

// Placeholder components for remaining pages

const Reports = () => (
  <div className="text-center py-12">
    <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
    <p className="text-gray-600 mt-2">Coming soon...</p>
  </div>
);

const Settings = () => (
  <div className="text-center py-12">
    <h2 className="text-2xl font-bold text-gray-900">System Settings</h2>
    <p className="text-gray-600 mt-2">Coming soon...</p>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuthProvider();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  return user ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  const authValue = useAuthProvider();

  return (
    <AuthContext.Provider value={authValue}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/users" element={<UserManagement />} />
                    <Route path="/products" element={<ProductManagement />} />
                    <Route path="/quotations" element={<QuotationManagement />} />
                    <Route path="/orders" element={<OrderManagement />} />
                    <Route path="/invoices" element={<InvoiceManagement />} />
                    <Route path="/contact-logs" element={<ContactLogs />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<Settings />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;