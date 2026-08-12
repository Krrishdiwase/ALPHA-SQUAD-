import React, { useState } from 'react';
import { Complaint, ComplaintStatus, User } from '../types';
import { ComplaintCard } from './ComplaintCard';
import { Building2, AlertTriangle, Wrench, CheckCircle, Clock, Layers, Filter } from 'lucide-react';

interface GovernmentViewProps {
  user: User;
  complaints: Complaint[];
  onUpdateStatus: (id: string, status: ComplaintStatus) => void;
  onPrepareSolve: (id: string) => void;
}

export const GovernmentView: React.FC<GovernmentViewProps> = ({
  user,
  complaints,
  onUpdateStatus,
  onPrepareSolve,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const totalCount = complaints.length;
  const highPriorityCount = complaints.filter((c) => c.priority === 'High').length;
  const workingCount = complaints.filter((c) => c.status === 'In Working').length;
  const solvedCount = complaints.filter((c) => c.status === 'Solved').length;

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      !searchQuery.trim() ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      c.area.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase().trim());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || c.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-6">
      
      {/* Nodal Officer Banner */}
      <div className="bg-gradient-to-r from-[#004d40] via-[#00695c] to-[#073b4c] text-white p-6 rounded-2xl shadow-md flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" /> Government Nodal Administration
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">{user.name}</h2>
          <p className="text-xs sm:text-sm text-emerald-100 mt-1">
            {user.designation || 'Executive Engineer • Urban Grievance Department'}
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl sm:text-3xl font-black text-[#00695c]">{totalCount}</div>
          <div className="text-xs font-bold text-slate-700 mt-0.5">Total Registered</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl sm:text-3xl font-black text-rose-600 flex items-center justify-center gap-1">
            <AlertTriangle className="w-5 h-5 text-rose-500 hidden sm:inline" />
            {highPriorityCount}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-0.5">High Priority</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl sm:text-3xl font-black text-blue-600 flex items-center justify-center gap-1">
            <Wrench className="w-5 h-5 text-blue-500 hidden sm:inline" />
            {workingCount}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-0.5">In Progress</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 flex items-center justify-center gap-1">
            <CheckCircle className="w-5 h-5 text-emerald-500 hidden sm:inline" />
            {solvedCount}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-0.5">Resolved</div>
        </div>
      </div>

      {/* Admin Grievances Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#00695c]" /> Grievance Administrative Registry
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, ward, category..."
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:bg-white focus:border-[#00695c] outline-none"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Working">In Working</option>
              <option value="Solved">Solved</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredComplaints.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">No grievances match the filter criteria.</div>
          ) : (
            filteredComplaints.map((c) => (
              <ComplaintCard
                key={c.id}
                complaint={c}
                userRole="government"
                onUpdateStatus={onUpdateStatus}
                onPrepareSolve={onPrepareSolve}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
