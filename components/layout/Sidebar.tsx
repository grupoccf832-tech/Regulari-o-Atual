
import React from 'react';
import Icon from '../ui/Icon';
import { useAuth } from '../../hooks/useAuth';
import { UserRole } from '../../types';
import { ViewType } from './DashboardLayout';
import { useSettings } from '../../hooks/useSettings';
import { useLayoutSettings } from '../../hooks/useLayoutSettings';

interface SidebarProps {
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const NavLink: React.FC<{
  icon: 'dashboard' | 'clients' | 'processes' | 'settings' | 'bot' | 'dollar-sign';
  label: string;
  isActive: boolean;
  onClick: () => void;
  isSlim: boolean;
}> = ({ icon, label, isActive, onClick, isSlim }) => (
  <button
    onClick={onClick}
    title={isSlim ? label : ''}
    className={`group relative flex items-center w-full py-3 transition-colors duration-200 ${
      isSlim ? 'justify-center' : 'px-4'
    } ${
      isActive
        ? 'bg-active-menu text-white'
        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
    }`}
  >
    <Icon name={icon} className="h-6 w-6 flex-shrink-0" />
    <span
      className={`font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
        isSlim ? 'w-0 ml-0 opacity-0' : 'w-auto ml-3 opacity-100'
      }`}
    >
      {label}
    </span>
    {isSlim && (
      <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-gray-800 text-white text-sm font-medium rounded-md shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:z-50 transition-opacity duration-200 delay-200 whitespace-nowrap">
        {label}
        <div className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-2 bg-inherit transform rotate-45"></div>
      </div>
    )}
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setOpen, activeView, setActiveView }) => {
  const { user } = useAuth();
  const { companyLogo } = useSettings();
  const { isSidebarSlim } = useLayoutSettings();

  const handleNavigation = (view: ViewType) => {
    setActiveView(view);
    if (window.innerWidth < 1024) { // Close sidebar on mobile after navigation
        setOpen(false);
    }
  }

  const navItems = [
    { view: 'dashboard', icon: 'dashboard', label: 'Dashboard', roles: [UserRole.ADMIN, UserRole.USER] },
    { view: 'crm', icon: 'clients', label: 'CRM', roles: [UserRole.ADMIN, UserRole.USER] },
    { view: 'quotes', icon: 'dollar-sign', label: 'Orçamentos', roles: [UserRole.ADMIN, UserRole.USER] },
    { view: 'processes', icon: 'processes', label: 'Processos', roles: [UserRole.ADMIN, UserRole.USER] },
    { view: 'ai-assistant', icon: 'bot', label: 'Assistente IA', roles: [UserRole.ADMIN, UserRole.USER] },
    { view: 'settings', icon: 'settings', label: 'Configurações', roles: [UserRole.ADMIN, UserRole.USER] },
  ];

  return (
    <>
      <div
        className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setOpen(false)}
      ></div>
      <div
        className={`fixed inset-y-0 left-0 z-30 bg-white dark:bg-gray-800 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-all duration-300 ease-in-out lg:relative lg:translate-x-0 lg:flex-shrink-0 flex flex-col border-r border-gray-200 dark:border-gray-700 ${
            isSidebarSlim ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <div className={`flex items-center h-20 border-b border-gray-200 dark:border-gray-700 px-4 transition-all duration-300 ${isSidebarSlim ? 'justify-center' : 'justify-start'}`}>
          <div className="flex items-center overflow-hidden">
            {companyLogo ? (
                <img src={companyLogo} alt="Logo da Empresa" className={`w-auto transition-all duration-300 ${isSidebarSlim ? 'max-h-10' : 'max-h-12'}`} />
            ) : (
               <h1 className={`font-bold text-primary transition-all duration-300 whitespace-nowrap ${isSidebarSlim ? 'w-0 opacity-0' : 'w-auto opacity-100 text-2xl'}`}>
                  Gestão Premium
               </h1>
            )}
          </div>
        </div>

        <nav className="flex-1 mt-4">
          {navItems.map(item => (
            user && item.roles.includes(user.role) && (
              <NavLink
                key={item.view}
                icon={item.icon as any}
                label={item.label}
                isActive={activeView === item.view}
                onClick={() => handleNavigation(item.view as ViewType)}
                isSlim={isSidebarSlim}
              />
            )
          ))}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;