
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Icon from '../ui/Icon';
import { useLayoutSettings } from '../../hooks/useLayoutSettings';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { isSidebarSlim, toggleSidebarSlim } = useLayoutSettings();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (!user) return null;

  return (
    <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center">
        <button onClick={toggleSidebar} className="text-gray-500 dark:text-gray-400 focus:outline-none lg:hidden">
          <Icon name="menu" className="h-6 w-6" />
        </button>
         <button
            onClick={toggleSidebarSlim}
            className="p-1 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors hidden lg:block"
            title={isSidebarSlim ? "Expandir menu" : "Recolher menu"}
        >
            <Icon name={isSidebarSlim ? 'chevrons-right' : 'chevrons-left'} className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-semibold text-gray-800 dark:text-white ml-3">
          Painel de Controle
        </h1>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-3 focus:outline-none">
          <img src={user.avatarUrl} alt="Avatar" className="h-10 w-10 rounded-full object-cover" />
          <div className="hidden md:block text-left">
            <div className="font-semibold text-gray-800 dark:text-white">{user.name}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">{user.role}</div>
          </div>
          <Icon name="chevron-down" className="h-5 w-5 text-gray-500 dark:text-gray-400 hidden md:block" />
        </button>
        
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-700">
            <button
              onClick={logout}
              className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Icon name="logout" className="w-5 h-5 mr-2" />
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;