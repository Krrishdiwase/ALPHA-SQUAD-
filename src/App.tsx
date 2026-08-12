import React, { useState, useEffect } from 'react';
import { User, Complaint, ComplaintStatus } from './types';
import { INITIAL_COMPLAINTS } from './data/seed';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { LoginPage } from './components/LoginPage';
import { HomeView } from './components/HomeView';
import { LodgeComplaintView } from './components/LodgeComplaintView';
import { TrackStatusView } from './components/TrackStatusView';
import { WorkerView } from './components/WorkerView';
import { GovernmentView } from './components/GovernmentView';
import { GPSModal } from './components/GPSModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('jan_shikayat_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    try {
      const saved = localStorage.getItem('jan_shikayat_complaints');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return INITIAL_COMPLAINTS;
    } catch {
      return INITIAL_COMPLAINTS;
    }
  });

  const [currentView, setCurrentView] = useState<string>('home');
  const [isGPSModalOpen, setIsGPSModalOpen] = useState<boolean>(false);
  const [activeSolvingId, setActiveSolvingId] = useState<string | null>(null);
  const [initialSearchId, setInitialSearchId] = useState<string>('');

  // Persist to LocalStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('jan_shikayat_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('jan_shikayat_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('jan_shikayat_complaints', JSON.stringify(complaints));
  }, [complaints]);

  // Login handler
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'worker') {
      setCurrentView('worker');
    } else if (user.role === 'government') {
      setCurrentView('government');
    } else {
      setCurrentView('home');
    }
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('home');
  };

  // Update status
  const handleUpdateStatus = (id: string, newStatus: ComplaintStatus) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );
  };

  // Resolve with proof (worker)
  const handleResolveWithProof = (
    id: string,
    workerPhoto: string,
    lat: number,
    lng: number
  ) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'Solved',
              workerPhoto,
              workerLatitude: lat,
              workerLongitude: lng,
              resolvedAt: new Date().toLocaleString('en-IN'),
            }
          : c
      )
    );
  };

  // Submit new complaint
  const handleSubmitComplaint = (newComplaint: Complaint, updatedList: Complaint[]) => {
    setComplaints(updatedList);
    setInitialSearchId(newComplaint.id);
    setCurrentView('tracker');
  };

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col">
      {/* Top Header */}
      <Header user={currentUser} onLogout={handleLogout} />

      {/* Navigation */}
      <Navigation
        currentView={currentView}
        onNavigate={setCurrentView}
        userRole={currentUser.role}
        onOpenGPSModal={() => setIsGPSModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {currentView === 'home' && (
          <HomeView
            complaints={complaints}
            onNavigate={setCurrentView}
            onOpenGPSModal={() => setIsGPSModalOpen(true)}
          />
        )}

        {currentView === 'lodge' && (
          <LodgeComplaintView
            user={currentUser}
            complaints={complaints}
            onSubmit={handleSubmitComplaint}
          />
        )}

        {currentView === 'tracker' && (
          <TrackStatusView
            complaints={complaints}
            userRole={currentUser.role}
            userMobile={currentUser.mobile}
            initialSearchId={initialSearchId}
            onUpdateStatus={handleUpdateStatus}
            onPrepareSolve={(id) => {
              setActiveSolvingId(id);
              setCurrentView('worker');
            }}
          />
        )}

        {currentView === 'worker' && (
          <WorkerView
            user={currentUser}
            complaints={complaints}
            onUpdateStatus={handleUpdateStatus}
            onResolveWithProof={handleResolveWithProof}
            activeSolvingId={activeSolvingId}
            onClearActiveSolvingId={() => setActiveSolvingId(null)}
          />
        )}

        {currentView === 'government' && (
          <GovernmentView
            user={currentUser}
            complaints={complaints}
            onUpdateStatus={handleUpdateStatus}
            onPrepareSolve={(id) => {
              setActiveSolvingId(id);
              setCurrentView('worker');
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#00332c] text-emerald-100 text-xs py-6 border-t border-[#004d40] mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <div className="font-bold text-white text-sm">Jan Shikayat Portal (जन शिकायत पोर्टल)</div>
            <div className="text-emerald-300">Designed for Ministry of Housing & Urban Affairs, Govt of India</div>
          </div>
          <div className="text-emerald-200/80">
            Helpline: <strong>1800-11-0001</strong> • Transparent & Accountable Civic Governance
          </div>
        </div>
      </footer>

      {/* GPS Modal */}
      <GPSModal
        isOpen={isGPSModalOpen}
        onClose={() => setIsGPSModalOpen(false)}
      />
    </div>
  );
}
