import React, { useState, useEffect } from 'react';
import { Complaint, ComplaintStatus, Role } from '../types';
import { ComplaintCard } from './ComplaintCard';
import { Search, Filter, RefreshCw, Layers } from 'lucide-react';

interface TrackStatusViewProps {
  complaints: Complaint[];
  userRole: Role;
  userMobile: string;
  initialSearchId?: string;
  onUpdateStatus?: (id: string, status: ComplaintStatus) => void;
  onPrepareSolve?: (id: string) => void;
}

export const TrackStatusView: React.FC<TrackStatusViewProps> = ({
  complaints,
  userRole,
  userMobile,
  initialSearchId = '',
  onUpdateStatus,
  onPrepareSolve,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchId);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showOnlyMine, setShowOnlyMine] = useState<boolean>(userRole === 'citizen');

  useEffect(() => {
    if (initialSearchId) {
      setSearchQuery(initialSearchId);
    }
  }, [initialSearchId]);

  const categories = Array.from(new Set(complaints.map((c) => c.category)));

  const filteredComplaints = complaints.filter((c) => {
    // ID or Area or Description Search
    const queryMatch =
      !searchQuery.trim() ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      c.area.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase().trim());

    // Status Filter
    const statusMatch = filterStatus === 'all' || c.status === filterStatus;

    // Category Filter
    const categoryMatch = filterCategory === 'all' || c.category === filterCategory;

    // Citizen mine filter
    const mineMatch = !showOnlyMine || c.citizen === userMobile;

    return queryMatch && statusMatch && categoryMatch && mineMatch;
  });

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Search className="w-5 h-5 text-[#00695c]" /> Track Complaint Status / शिकायत स्थिति
          </h2>
          {userRole === 'citizen' && (
            <label className="flex items-center gap-2 text-xs font-bold text-[#00695c] cursor-pointer bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              <input
                type="checkbox"
                checked={showOnlyMine}
                onChange={(e) => setShowOnlyMine(e.target.checked)}
                className="rounded border-slate-300 text-[#00695c] focus:ring-[#00695c]"
              />
              <span>Show Only My Complaints</span>
            </label>
          )}
        </div>

        {/* Input Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Complaint ID (e.g. JS-1723...), category, area..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-[#00695c] focus:ring-2 focus:ring-[#00695c]/20 outline-none transition-all"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:border-[#00695c] outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Working">In Working</option>
              <option value="Solved">Solved</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:border-[#00695c] outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Count Banner */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span className="font-semibold flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-[#00695c]" />
          Showing <strong className="text-slate-800">{filteredComplaints.length}</strong> grievance record(s)
        </span>
        {(searchQuery || filterStatus !== 'all' || filterCategory !== 'all') && (
          <button
            onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
              setFilterCategory('all');
            }}
            className="text-[#00695c] font-bold hover:underline flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Reset Filters
          </button>
        )}
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {filteredComplaints.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 space-y-2">
            <div className="text-4xl">🔍</div>
            <div className="font-bold text-slate-700">No matching grievances found</div>
            <div className="text-xs">Try adjusting your search query or filter settings.</div>
          </div>
        ) : (
          filteredComplaints.map((c) => (
            <ComplaintCard
              key={c.id}
              complaint={c}
              userRole={userRole}
              onUpdateStatus={onUpdateStatus}
              onPrepareSolve={onPrepareSolve}
            />
          ))
        )}
      </div>
    </div>
  );
};
