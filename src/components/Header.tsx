import React from 'react';
import { User } from '../types';
import { LogOut, Phone, ShieldCheck, Scale } from 'lucide-react';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-[#004d40] text-white shadow-md">
      {/* Top Utility Bar */}
      <div className="bg-[#00332c] border-b border-[#005b4d] text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2 text-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-medium">National Public Grievance Redressal System</span>
          </div>
          <div className="flex items-center gap-4 text-emerald-100">
            <span className="hidden sm:inline">Toll Free Helpline:</span>
            <a
              href="tel:1800110001"
              className="flex items-center gap-1 font-bold text-amber-300 hover:underline"
            >
              <Phone className="w-3 h-3" /> 1800-11-0001
            </a>
          </div>
        </div>
      </div>

      {/* Main Branding Section */}
      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white text-[#00695c] rounded-full flex items-center justify-center text-2xl sm:text-3xl font-extrabold shadow-inner shrink-0 border-2 border-emerald-300">
            <Scale className="w-8 h-8 text-[#00695c]" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-emerald-200 font-semibold">
              भारत सरकार | Government of India
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
              Ministry of Housing & Urban Affairs
            </h1>
            <div className="flex items-center gap-2 text-sm text-emerald-100 font-medium">
              <span>आवास एवं शहरी कार्य मंत्रालय</span>
              <span className="text-emerald-400">•</span>
              <span className="text-amber-300 font-semibold">JAN SHIKAYAT PORTAL</span>
            </div>
          </div>
        </div>

        {/* Logged User Info */}
        {user && (
          <div className="flex items-center justify-between md:justify-end gap-3 bg-[#005b4d]/70 backdrop-blur-sm p-3 rounded-xl border border-emerald-500/30">
            <div className="text-right">
              <div className="text-sm font-bold text-white flex items-center justify-end gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                {user.name}
              </div>
              <div className="text-xs text-emerald-200 flex items-center justify-end gap-2">
                <span className="capitalize px-1.5 py-0.5 bg-emerald-900/60 rounded text-[11px] font-medium border border-emerald-400/30">
                  {user.role === 'government' ? 'Govt Servant' : user.role}
                </span>
                <span>{user.mobile}</span>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold rounded-lg border border-rose-400/30 transition-all shadow-sm active:scale-95 shrink-0"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
