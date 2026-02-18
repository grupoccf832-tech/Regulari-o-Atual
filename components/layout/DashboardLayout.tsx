
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import DashboardHome from '../dashboard/DashboardHome';
import CRMView from '../dashboard/CRMView';
import ProcessesView from '../dashboard/ProcessesView';
import AIAssistant from '../dashboard/AIAssistant';
import SettingsView from '../dashboard/SettingsView';
import QuotesView from '../dashboard/QuotesView';

export type ViewType = 'dashboard' | 'crm' | 'processes' | 'quotes' | 'ai-assistant' | 'settings';

const DashboardLayout: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardHome />;
      case 'crm':
        return <CRMView setActiveView={setActiveView} />;
      case 'processes':
        return <ProcessesView />;
      case 'quotes':
        return <QuotesView />;
      case 'ai-assistant':
        return <AIAssistant />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Sidebar isOpen={isSidebarOpen} setOpen={setSidebarOpen} activeView={activeView} setActiveView={setActiveView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 md:p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;