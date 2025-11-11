import React from 'react';
import type { View } from '../App';
import { ChartBarIcon, ClipboardDocumentCheckIcon, DocumentTextIcon, SparklesIcon, CameraIcon } from './Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const NavButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  const baseClasses = "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-secondary focus:ring-white";
  const activeClasses = "bg-brand-secondary text-white shadow-md";
  const inactiveClasses = "text-white hover:bg-brand-secondary/80";

  return (
    <button onClick={onClick} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};

export const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  return (
    <header className="bg-brand-primary shadow-lg sticky top-0 z-10">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-white flex items-center space-x-2">
              <SparklesIcon className="h-8 w-8" />
              <span className="text-xl font-bold">5S ProAudit</span>
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
            <NavButton
              label="Panel de Control"
              icon={<ChartBarIcon className="h-5 w-5" />}
              isActive={currentView === 'dashboard'}
              onClick={() => setCurrentView('dashboard')}
            />
            <NavButton
              label="Realizar Auditoría"
              icon={<ClipboardDocumentCheckIcon className="h-5 w-5" />}
              isActive={currentView === 'audit'}
              onClick={() => setCurrentView('audit')}
            />
             <NavButton
              label="Auditoría Visual"
              icon={<CameraIcon className="h-5 w-5" />}
              isActive={currentView === 'visual_audit'}
              onClick={() => setCurrentView('visual_audit')}
            />
            <NavButton
              label="Estándares"
              icon={<DocumentTextIcon className="h-5 w-5" />}
              isActive={currentView === 'standards'}
              onClick={() => setCurrentView('standards')}
            />
          </div>
        </div>
      </nav>
    </header>
  );
};