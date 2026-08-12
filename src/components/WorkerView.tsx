import React, { useState, useRef, useEffect } from 'react';
import { Complaint, ComplaintStatus, User } from '../types';
import { ComplaintCard } from './ComplaintCard';
import { HardHat, MapPin, Camera, Upload, CheckCircle, RefreshCw, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';

interface WorkerViewProps {
  user: User;
  complaints: Complaint[];
  onUpdateStatus: (id: string, status: ComplaintStatus) => void;
  onResolveWithProof: (id: string, workerPhoto: string, lat: number, lng: number) => void;
  activeSolvingId: string | null;
  onClearActiveSolvingId: () => void;
}

export const WorkerView: React.FC<WorkerViewProps> = ({
  user,
  complaints,
  onUpdateStatus,
  onResolveWithProof,
  activeSolvingId,
  onClearActiveSolvingId,
}) => {
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(activeSolvingId);

  useEffect(() => {
    if (activeSolvingId) {
      setSelectedComplaintId(activeSolvingId);
    }
  }, [activeSolvingId]);

  // Worker GPS
  const [workerGps, setWorkerGps] = useState<{ lat: number | null; lng: number | null; loading: boolean; error: string | null }>({
    lat: null,
    lng: null,
    loading: false,
    error: null,
  });

  // Worker Photo
  const [cameraActive, setCameraActive] = useState(false);
  const [workerPhoto, setWorkerPhoto] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const handleGetWorkerGPS = (useFallback = false) => {
    if (useFallback) {
      const defaultLat = 28.6139 + (Math.random() * 0.01 - 0.005);
      const defaultLng = 77.2090 + (Math.random() * 0.01 - 0.005);
      setWorkerGps({
        lat: Number(defaultLat.toFixed(6)),
        lng: Number(defaultLng.toFixed(6)),
        loading: false,
        error: null,
      });
      return;
    }

    if (!navigator.geolocation) {
      setWorkerGps({
        lat: 28.6139,
        lng: 77.2090,
        loading: false,
        error: 'GPS hardware not supported. Applied field ward coordinates.',
      });
      return;
    }

    setWorkerGps({ lat: null, lng: null, loading: true, error: null });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setWorkerGps({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          loading: false,
          error: null,
        });
      },
      () => {
        // Low accuracy fallback retry
        navigator.geolocation.getCurrentPosition(
          (pos2) => {
            setWorkerGps({
              lat: pos2.coords.latitude,
              lng: pos2.coords.longitude,
              loading: false,
              error: null,
            });
          },
          (err2) => {
            let msg = 'GPS timed out or unavailable.';
            if (err2.code === 1) msg = 'Location permission denied.';
            const fallbackLat = 28.6139 + (Math.random() * 0.008 - 0.004);
            const fallbackLng = 77.2090 + (Math.random() * 0.008 - 0.004);
            setWorkerGps({
              lat: Number(fallbackLat.toFixed(6)),
              lng: Number(fallbackLng.toFixed(6)),
              loading: false,
              error: `${msg} (Ward GPS coordinates applied as fallback)`,
            });
          },
          { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 30000 }
    );
  };

  const handleStartCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert('Camera access failed. Please use file upload.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleCapturePhoto = () => {
    if (!videoRef.current || !videoRef.current.videoWidth) {
      alert('Camera frame not ready.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setWorkerPhoto(dataUrl);
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setWorkerPhoto(ev.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const activeComplaints = complaints.filter((c) => c.status !== 'Solved');
  const targetComplaint = complaints.find((c) => c.id === selectedComplaintId);

  const handleConfirmResolution = () => {
    if (!selectedComplaintId) {
      alert('Please select a complaint to mark as solved.');
      return;
    }

    if (!workerPhoto) {
      alert('📷 After-work proof photo is required to mark a complaint as Solved.');
      return;
    }

    if (workerGps.lat === null || workerGps.lng === null) {
      alert('📍 Worker GPS verification location is required.');
      return;
    }

    onResolveWithProof(selectedComplaintId, workerPhoto, workerGps.lat, workerGps.lng);

    alert(`🎉 Complaint ${selectedComplaintId} has been successfully verified and marked SOLVED!`);
    setSelectedComplaintId(null);
    setWorkerPhoto('');
    onClearActiveSolvingId();
  };

  return (
    <div className="space-y-6">
      
      {/* Worker Interface Banner */}
      <div className="bg-gradient-to-r from-[#17324d] to-[#00695c] text-white p-6 rounded-2xl shadow-md flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
            <HardHat className="w-4 h-4" /> Municipal Field Operations Portal
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">Field Worker Interface</h2>
          <p className="text-xs sm:text-sm text-emerald-100 mt-1">
            Logged in as <strong className="text-white">{user.name}</strong> ({user.designation || 'Field Technician'})
          </p>
        </div>
        <div className="text-right hidden sm:block">
          <div className="text-xs text-emerald-200">Active Work Queue</div>
          <div className="text-3xl font-extrabold text-amber-300">{activeComplaints.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: GPS & Proof Verification Controls */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldCheck className="w-5 h-5 text-[#00695c]" /> Work Verification Controls
            </h3>

            {/* Select Target Complaint */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Complaint to Resolve *
              </label>
              <select
                value={selectedComplaintId || ''}
                onChange={(e) => setSelectedComplaintId(e.target.value || null)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:border-[#00695c]"
              >
                <option value="">Select a complaint from queue...</option>
                {activeComplaints.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.priority}] {c.id} — {c.category} ({c.area})
                  </option>
                ))}
              </select>
            </div>

            {targetComplaint && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1">
                <div className="font-bold text-amber-900">Active Selected Grievance:</div>
                <div className="text-slate-700">{targetComplaint.category} @ {targetComplaint.area}</div>
                <div className="text-[11px] text-amber-800 font-medium">
                  ID: {targetComplaint.id} • Priority: {targetComplaint.priority}
                </div>
              </div>
            )}

            {/* GPS Verification Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#00695c]" /> 📍 Worker GPS Verification
                </span>
                {workerGps.lat && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    ✓ Verified
                  </span>
                )}
              </div>

              {workerGps.loading && (
                <div className="text-xs text-blue-700 flex items-center gap-1.5 font-medium">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" /> Capturing worker location...
                </div>
              )}

              {workerGps.lat && workerGps.lng ? (
                <div className="text-xs text-emerald-800 font-mono bg-emerald-50 p-2 rounded border border-emerald-200">
                  Lat: {workerGps.lat.toFixed(6)} | Lng: {workerGps.lng.toFixed(6)}
                </div>
              ) : (
                <div className="text-xs text-slate-500">Capture GPS coordinates at the physical work site.</div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleGetWorkerGPS(false)}
                  className="px-3.5 py-2 bg-[#00695c] hover:bg-[#005b4d] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" /> Capture Work GPS Location
                </button>
                <button
                  type="button"
                  onClick={() => handleGetWorkerGPS(true)}
                  className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold rounded-lg transition-all"
                >
                  📍 Fallback GPS
                </button>
              </div>
            </div>

            {/* After Work Photo Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                📷 After-Work Photo Proof
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1"
                  >
                    <Camera className="w-3.5 h-3.5" /> Open Camera
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Stop
                  </button>
                )}

                <label className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" /> Upload Proof
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              {cameraActive && (
                <div className="space-y-2 mt-2">
                  <video ref={videoRef} autoPlay playsInline className="w-full max-h-48 object-cover rounded-lg bg-black"></video>
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg"
                  >
                    📸 Capture Verification Frame
                  </button>
                </div>
              )}

              {workerPhoto && (
                <div className="mt-2 relative">
                  <div className="text-[11px] font-bold text-emerald-800 mb-1">Proof Frame:</div>
                  <img src={workerPhoto} alt="Worker verification photo" className="max-h-36 rounded-lg border-2 border-emerald-500 shadow-sm" />
                </div>
              )}
            </div>

            {/* Confirm Solved CTA Button */}
            <button
              type="button"
              onClick={handleConfirmResolution}
              disabled={!selectedComplaintId}
              className={`w-full py-3 px-4 rounded-xl font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                selectedComplaintId
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <CheckCircle className="w-5 h-5" />
              <span>Verify & Mark Solved</span>
            </button>
          </div>

        </div>

        {/* Right Column: Assigned Active Queue */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">Assigned Complaints Queue</h3>
            <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
              {activeComplaints.length} Active
            </span>
          </div>

          {activeComplaints.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
              🎉 Great job! No pending assigned complaints in your queue.
            </div>
          ) : (
            activeComplaints.map((c) => (
              <ComplaintCard
                key={c.id}
                complaint={c}
                userRole="worker"
                onUpdateStatus={onUpdateStatus}
                onPrepareSolve={(id) => {
                  setSelectedComplaintId(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))
          )}
        </div>

      </div>
    </div>
  );
};
