import React from 'react';
import { Complaint } from '../types';
import { FilePlus2, Search, MapPin, AlertCircle, ArrowRight, CheckCircle2, Clock, Wrench, ShieldAlert } from 'lucide-react';

interface HomeViewProps {
  complaints: Complaint[];
  onNavigate: (view: string) => void;
  onOpenGPSModal: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  complaints,
  onNavigate,
  onOpenGPSModal,
}) => {
  const totalCount = complaints.length;
  const solvedCount = complaints.filter((c) => c.status === 'Solved').length;
  const workingCount = complaints.filter((c) => c.status === 'In Working').length;
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;

  const highPriority = complaints.filter((c) => c.priority === 'High').length;
  const mediumPriority = complaints.filter((c) => c.priority === 'Medium').length;
  const lowPriority = complaints.filter((c) => c.priority === 'Low').length;

  const recentComplaints = [...complaints].reverse().slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Official Notice Banner */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl shadow-sm text-xs sm:text-sm text-amber-900 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">📢 Automatic Priority System:</span> Citizen complaints are automatically grouped by civic problem category and GPS location proximity. Multiple citizens reporting the same problem automatically elevate its priority level (High / Medium / Low).
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Content Area (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Satyamev Jayate Hero */}
          <div className="bg-gradient-to-br from-[#004d40] via-[#00695c] to-[#00796b] text-white p-6 sm:p-8 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none"></div>

            <div className="relative z-10 space-y-3">
              <div className="inline-block px-3 py-1 bg-amber-400/20 text-amber-300 rounded-full text-xs font-bold tracking-widest uppercase border border-amber-400/30">
                Satyamev Jayate • सत्यमेव जयते
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                Jan Shikayat Portal — जन शिकायत पोर्टल
              </h2>

              <p className="text-sm text-emerald-100 max-w-xl leading-relaxed">
                Empowering citizens through transparent governance, real-time grievance tracking, GPS location mapping, and field verification.
              </p>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate('lodge')}
                  className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-md transition-all duration-200 flex items-center gap-2 active:scale-95"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>Lodge Grievance / शिकायत दर्ज करें</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Key Statistics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-black text-[#00695c]">{totalCount}</div>
              <div className="text-xs font-bold text-slate-700 mt-0.5">Received</div>
              <div className="text-[10px] text-slate-400">प्राप्त शिकायतें</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 hidden sm:inline" />
                {solvedCount}
              </div>
              <div className="text-xs font-bold text-slate-700 mt-0.5">Solved</div>
              <div className="text-[10px] text-slate-400">निस्तारित शिकायतें</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-black text-blue-600 flex items-center justify-center gap-1">
                <Wrench className="w-5 h-5 text-blue-500 hidden sm:inline" />
                {workingCount}
              </div>
              <div className="text-xs font-bold text-slate-700 mt-0.5">In Working</div>
              <div className="text-[10px] text-slate-400">कार्य प्रगति पर</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-black text-amber-600 flex items-center justify-center gap-1">
                <Clock className="w-5 h-5 text-amber-500 hidden sm:inline" />
                {pendingCount}
              </div>
              <div className="text-xs font-bold text-slate-700 mt-0.5">Pending</div>
              <div className="text-[10px] text-slate-400">लंबित शिकायतें</div>
            </div>
          </div>

          {/* Recent Grievances Stream */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm sm:text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#00695c]" /> Recent Grievances / हालिया शिकायतें
              </h3>
              <button
                onClick={() => onNavigate('tracker')}
                className="text-xs font-semibold text-[#00695c] hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {recentComplaints.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">No complaints logged yet.</div>
              ) : (
                recentComplaints.map((c) => (
                  <div key={c.id} className="p-4 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-sm">{c.category}</span>
                        <span className="text-[11px] font-mono font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {c.id}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                        <span>📍 {c.area}</span>
                        <span>•</span>
                        <span>👥 {c.reports} Citizen Report(s)</span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          c.status === 'Solved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'In Working'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Sidebar Controls (1 Col) */}
        <div className="space-y-6">
          
          {/* Quick Citizen Services Panel */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-800 text-sm">
              Citizen Services / नागरिक सेवाएं
            </div>

            <div className="divide-y divide-slate-100">
              <button
                onClick={() => onNavigate('lodge')}
                className="w-full p-4 hover:bg-emerald-50/50 flex items-center justify-between text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-100 text-[#00695c] rounded-xl group-hover:scale-105 transition-transform">
                    <FilePlus2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 text-sm group-hover:text-[#00695c]">Lodge Grievance</div>
                    <div className="text-xs text-slate-500">शिकायत दर्ज करें</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#00695c] group-hover:translate-x-1 transition-all" />
              </button>

              <button
                onClick={() => onNavigate('tracker')}
                className="w-full p-4 hover:bg-emerald-50/50 flex items-center justify-between text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl group-hover:scale-105 transition-transform">
                    <Search className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 text-sm group-hover:text-[#00695c]">Track Grievance Status</div>
                    <div className="text-xs text-slate-500">स्थिति ट्रैक करें</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#00695c] group-hover:translate-x-1 transition-all" />
              </button>

              <button
                onClick={onOpenGPSModal}
                className="w-full p-4 hover:bg-emerald-50/50 flex items-center justify-between text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl group-hover:scale-105 transition-transform">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 text-sm group-hover:text-[#00695c]">GPS Location Service</div>
                    <div className="text-xs text-slate-500">अपना स्थान प्राप्त करें</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#00695c] group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>

          {/* Priority Breakdown Box */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-[#00695c] text-white font-bold text-sm flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-300" /> Priority Escalation Breakdown
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between text-sm p-2 bg-rose-50 rounded-lg border border-rose-100">
                <span className="font-medium text-rose-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span> High Priority (5+ reports)
                </span>
                <span className="font-extrabold text-rose-700 font-mono text-base">{highPriority}</span>
              </div>

              <div className="flex items-center justify-between text-sm p-2 bg-amber-50 rounded-lg border border-amber-100">
                <span className="font-medium text-amber-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Medium Priority (2-4 reports)
                </span>
                <span className="font-extrabold text-amber-700 font-mono text-base">{mediumPriority}</span>
              </div>

              <div className="flex items-center justify-between text-sm p-2 bg-emerald-50 rounded-lg border border-emerald-100">
                <span className="font-medium text-emerald-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> Low Priority (1 report)
                </span>
                <span className="font-extrabold text-emerald-700 font-mono text-base">{lowPriority}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
