import React from 'react';
import { Role } from '../types';
import { Home, FilePlus2, Search, HardHat, Building2, MapPin } from 'lucide-react';

interface NavigationProps {
  currentView: string;
  onNavigate: (view: string) => void;
  userRole: Role;
  onOpenGPSModal: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentView,
  onNavigate,
  userRole,
  onOpenGPSModal,
}) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home, roles: ['citizen', 'government', 'worker'] },
    { id: 'lodge', label: 'Lodge Grievance', icon: FilePlus2, roles: ['citizen'] },
    { id: 'tracker', label: 'Track Status', icon: Search, roles: ['citizen', 'government', 'worker'] },
    { id: 'worker', label: 'Worker Portal', icon: HardHat, roles: ['worker'] },
    { id: 'government', label: 'Govt Dashboard', icon: Building2, roles: ['government'] },
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <nav className="bg-[#00332c] text-white border-b border-[#004d40] sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center justify-between overflow-x-auto no-scrollbar">
        <div className="flex items-center space-x-1 sm:space-x-2 py-2">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#00695c] text-white font-bold shadow-sm border border-emerald-400/30'
                    : 'text-emerald-100 hover:bg-[#004d40] hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-emerald-300'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onOpenGPSModal}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-[#004d40] hover:bg-[#00695c] text-amber-300 text-xs font-semibold rounded-lg border border-emerald-500/30 transition-all shrink-0"
        >
          <MapPin className="w-3.5 h-3.5 text-amber-400" />
          <span>GPS Locator</span>
        </button>
      </div>
    </nav>
  );
};
