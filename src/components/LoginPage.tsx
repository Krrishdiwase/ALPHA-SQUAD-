import React, { useState } from 'react';
import { Role, User } from '../types';
import { DEMO_ACCOUNTS } from '../data/seed';
import { Scale, UserCheck, Building2, HardHat, ShieldCheck, CheckCircle2, Lock, Phone } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<Role>('citizen');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const account = DEMO_ACCOUNTS[selectedRole];
    if (account && mobile.trim() === account.mobile && password.trim() === account.password) {
      onLogin(account);
    } else {
      setError('Invalid mobile number or password for the selected role.');
    }
  };

  const handleFillDemo = (role: Role) => {
    setSelectedRole(role);
    const demo = DEMO_ACCOUNTS[role];
    if (demo) {
      setMobile(demo.mobile);
      setPassword(demo.password);
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-slate-200">
        
        {/* Left Branding Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#073b4c] via-[#004d40] to-[#00695c] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-64 h-64 border-[30px] border-white/5 rounded-full pointer-events-none"></div>
          <div className="absolute -bottom-20 -right-20 w-64 h-64 border-[30px] border-white/5 rounded-full pointer-events-none"></div>

          <div>
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-[#00695c] shadow-lg mb-6 border-2 border-emerald-300">
              <Scale className="w-9 h-9" />
            </div>

            <div className="text-xs uppercase tracking-widest text-emerald-300 font-semibold mb-1">
              भारत सरकार | Government of India
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white mb-1">
              Jan Shikayat Portal
            </h1>
            <h2 className="text-xl font-medium text-emerald-200 mb-4">
              जन शिकायत पोर्टल
            </h2>

            <p className="text-sm text-emerald-100/90 leading-relaxed">
              Empowering citizens with a transparent platform for reporting, tracking, and resolving municipal and civic grievances.
            </p>

            <ul className="mt-8 space-y-3 text-xs sm:text-sm text-emerald-100">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Report potholes, garbage, water leakage & drainage</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>GPS enabled automatic location tagging</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Real-time photo evidence capture</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Automatic priority elevation for duplicate reports</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Worker after-work photo & GPS verification</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-4 border-t border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-200">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Official Portal for Citizen Grievance Redressal</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Login / लॉगिन</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Select your portal account type to proceed</p>
          </div>

          {/* Role Selection Tabs */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            <button
              type="button"
              onClick={() => {
                setSelectedRole('citizen');
                setError('');
              }}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-semibold ${
                selectedRole === 'citizen'
                  ? 'bg-emerald-50 border-[#00695c] text-[#00695c] ring-2 ring-[#00695c]/20 font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <UserCheck className="w-5 h-5 text-[#00695c]" />
              <span>Citizen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedRole('government');
                setError('');
              }}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-semibold ${
                selectedRole === 'government'
                  ? 'bg-emerald-50 border-[#00695c] text-[#00695c] ring-2 ring-[#00695c]/20 font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Building2 className="w-5 h-5 text-[#00695c]" />
              <span>Gov Servant</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedRole('worker');
                setError('');
              }}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-semibold ${
                selectedRole === 'worker'
                  ? 'bg-emerald-50 border-[#00695c] text-[#00695c] ring-2 ring-[#00695c]/20 font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <HardHat className="w-5 h-5 text-[#00695c]" />
              <span>Worker</span>
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter 10-digit mobile number"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-[#00695c] focus:ring-2 focus:ring-[#00695c]/20 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-[#00695c] focus:ring-2 focus:ring-[#00695c]/20 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-gradient-to-r from-[#00695c] to-[#004d40] hover:from-[#00796b] hover:to-[#005b4d] text-white text-sm font-bold rounded-xl shadow-md transition-all duration-200 active:scale-[0.99] mt-2"
            >
              Login / लॉगिन
            </button>
          </form>

          {/* Quick Fill Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Instant Demo Login (Tap to Autofill)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleFillDemo('citizen')}
                className="p-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-left transition-all group"
              >
                <div className="text-[11px] font-bold text-[#00695c] group-hover:underline">👤 Citizen</div>
                <div className="text-[10px] text-slate-600 font-mono">8862073085</div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('government')}
                className="p-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl text-left transition-all group"
              >
                <div className="text-[11px] font-bold text-blue-800 group-hover:underline">🏛️ Govt Servant</div>
                <div className="text-[10px] text-slate-600 font-mono">9876543210</div>
              </button>

              <button
                type="button"
                onClick={() => handleFillDemo('worker')}
                className="p-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl text-left transition-all group"
              >
                <div className="text-[11px] font-bold text-amber-800 group-hover:underline">👷 Worker</div>
                <div className="text-[10px] text-slate-600 font-mono">9999999999</div>
              </button>
            </div>
            <div className="text-[10px] text-slate-400 mt-2 text-center">
              Default password for all demo accounts: <code className="font-mono bg-slate-100 px-1 rounded">123456</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
