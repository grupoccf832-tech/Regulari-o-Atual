
import React, { createContext, useState, useContext, useEffect, ReactNode, useMemo } from 'react';

// Helper to get item from localStorage safely
const getItemFromStorage = (key: string, defaultValue: any) => {
    if (typeof window !== 'undefined') {
        const item = localStorage.getItem(key);
        try {
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error("Failed to parse JSON from localStorage", e);
            return defaultValue;
        }
    }
    return defaultValue;
};

interface LayoutSettingsContextType {
  isSidebarSlim: boolean;
  toggleSidebarSlim: () => void;
}

const LayoutSettingsContext = createContext<LayoutSettingsContextType | undefined>(undefined);

export const LayoutSettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isSidebarSlim, setIsSidebarSlim] = useState<boolean>(() => getItemFromStorage('layout_sidebar_slim', false));

  useEffect(() => {
    localStorage.setItem('layout_sidebar_slim', JSON.stringify(isSidebarSlim));
  }, [isSidebarSlim]);

  const toggleSidebarSlim = () => {
    setIsSidebarSlim(prev => !prev);
  };

  const value = useMemo(() => ({
    isSidebarSlim,
    toggleSidebarSlim
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [isSidebarSlim]);

  return (
    <LayoutSettingsContext.Provider value={value}>
      {children}
    </LayoutSettingsContext.Provider>
  );
};

export const useLayoutSettings = (): LayoutSettingsContextType => {
  const context = useContext(LayoutSettingsContext);
  if (context === undefined) {
    throw new Error('useLayoutSettings must be used within a LayoutSettingsProvider');
  }
  return context;
};
