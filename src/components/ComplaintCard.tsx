import React from 'react';
import { Complaint, ComplaintStatus, Role } from '../types';
import { MapPin, Users, Calendar, CheckCircle, Clock, Wrench, ExternalLink, AlertTriangle, Image as ImageIcon } from 'lucide-react';

interface ComplaintCardProps {
  complaint: Complaint;
  userRole?: Role;
  onUpdateStatus?: (id: string, status: ComplaintStatus) => void;
  onPrepareSolve?: (id: string) => void;
}

export const ComplaintCard: React.FC<ComplaintCardProps> = ({
  complaint,
  userRole,
  onUpdateStatus,
  onPrepareSolve,
}) => {
  const getStatusBadge = (status: ComplaintStatus) => {
    switch (status) {
      case 'Solved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Solved
          </span>
        );
      case 'In Working':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <Wrench className="w-3.5 h-3.5 text-blue-600 animate-spin" /> In Working
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending
          </span>
        );
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <AlertTriangle className="w-3 h-3 text-rose-600" /> High Priority
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            Medium Priority
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            Low Priority
          </span>
        );
    }
  };

  const googleMapsUrl = `https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base sm:text-lg font-bold text-slate-800">
              {complaint.category}
            </h3>
            <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              {complaint.id}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
            <span className="flex items-center gap-1 text-slate-700 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#00695c]" />
              {complaint.area}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              {complaint.createdAt}
            </span>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
          {getStatusBadge(complaint.status)}
          {getPriorityBadge(complaint.priority)}
        </div>
      </div>

      <p className="text-sm text-slate-600 mt-3 leading-relaxed">
        {complaint.description}
      </p>

      {/* Duplicate count notification */}
      <div className="mt-3 flex items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs">
        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <Users className="w-4 h-4 text-[#00695c]" />
          <span>
            Citizen Reports Linked: <strong className="text-[#00695c] font-bold">{complaint.reports}</strong>
          </span>
        </div>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs font-semibold text-[#00695c] hover:underline hover:text-[#004d40]"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>View Map</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Photos Section */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {complaint.image && (
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
              <ImageIcon className="w-3 h-3 text-slate-400" /> Citizen Photo Evidence
            </div>
            <a href={complaint.image} target="_blank" rel="noopener noreferrer">
              <img
                src={complaint.image}
                alt="Citizen complaint photo"
                className="w-full h-36 object-cover rounded-lg border border-slate-200 hover:opacity-95 transition-opacity"
              />
            </a>
          </div>
        )}

        {complaint.workerPhoto && (
          <div>
            <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider mb-1 flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-emerald-600" /> After-Work Verification
            </div>
            <a href={complaint.workerPhoto} target="_blank" rel="noopener noreferrer">
              <img
                src={complaint.workerPhoto}
                alt="Worker verification photo"
                className="w-full h-36 object-cover rounded-lg border border-emerald-300 ring-2 ring-emerald-500/20 hover:opacity-95 transition-opacity"
              />
            </a>
          </div>
        )}
      </div>

      {/* Action Buttons for Worker / Government */}
      {(userRole === 'worker' || userRole === 'government') && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          {onUpdateStatus && (
            <button
              onClick={() => onUpdateStatus(complaint.id, 'In Working')}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" /> Mark In Working
            </button>
          )}

          {onPrepareSolve ? (
            <button
              onClick={() => onPrepareSolve(complaint.id)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" /> Complete & Mark Solved
            </button>
          ) : (
            onUpdateStatus && (
              <button
                onClick={() => onUpdateStatus(complaint.id, 'Solved')}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Mark Solved
              </button>
            )
          )}

          {onUpdateStatus && (
            <button
              onClick={() => onUpdateStatus(complaint.id, 'Pending')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5" /> Set Pending
            </button>
          )}
        </div>
      )}
    </div>
  );
};
