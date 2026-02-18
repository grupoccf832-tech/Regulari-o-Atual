
import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simula a verificação de um token de sessão no carregamento da página
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  const login = useCallback(async (email: string, pass: string) => {
    setLoading(true);
    // Simula uma chamada de API de login
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Lógica de login de exemplo
    if (email === 'admin@premium.com' && pass === 'password') {
      setUser({
        id: '1',
        name: 'Admin Master',
        email: 'admin@premium.com',
        avatarUrl: `https://i.pravatar.cc/150?u=admin`,
        role: UserRole.ADMIN,
        companyId: 'comp-1'
      });
    } else if (email === 'user@premium.com' && pass === 'password') {
      setUser({
        id: '2',
        name: 'Usuário Padrão',
        email: 'user@premium.com',
        avatarUrl: `https://i.pravatar.cc/150?u=user`,
        role: UserRole.USER,
        companyId: 'comp-1'
      });
    } else {
        setLoading(false);
        throw new Error('Credenciais inválidas.');
    }
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
