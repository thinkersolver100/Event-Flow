
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentOrganization = async () => {
    try {
      const response = await api.get('/auth/me');
      setOrganization(
        response.data.organization || response.data.data?.organization || null
      );
    } catch (error) {
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentOrganization();
  }, []);

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);

    const currentOrganization =
      response.data.organization || response.data.data?.organization;

    setOrganization(currentOrganization || null);
    return response.data;
  };

  const register = async (details) => {
    const response = await api.post('/auth/register', details);

    const currentOrganization =
      response.data.organization || response.data.data?.organization;

    setOrganization(currentOrganization || null);
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setOrganization(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        organization,
        loading,
        isAuthenticated: Boolean(organization),
        login,
        register,
        logout,
        fetchCurrentOrganization,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
