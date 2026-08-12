import React, { useState, useRef, useEffect } from 'react';
import { Complaint, User } from '../types';
import { calculateDistance, determinePriority, formatTimestamp } from '../lib/utils';
import { MapPin, Camera, Upload, CheckCircle2, AlertTriangle, Send, RefreshCw, XCircle } from 'lucide-react';

interface LodgeComplaintViewProps {
  user: User;
  complaints: Complaint[];
  onSubmit: (newComplaint: Complaint, updatedComplaintsList: Complaint[]) => void;
}

export const LodgeComplaintView: React.FC<LodgeComplaintViewProps> = ({
  user,
  complaints,
  onSubmit,
}) => {
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [description, setDescription] = useState('');

  // GPS State
  const [gps, setGps] = useState<{ lat: number | null; lng: number | null; loading: boolean; error: string | null }>({
    lat: null,
    lng: null,
    loading: false,
    error: null,
  });

  // Camera & Image State
  const [cameraActive, setCameraActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Get GPS Location with Fallback
  const handleGetGPS = (useFallback = false) => {
    if (useFallback) {
      // Instant Fallback Coordinates (e.g. Ward 12 / Central Ward)
      const defaultLat = 28.6139 + (Math.random() * 0.01 - 0.005);
      const defaultLng = 77.2090 + (Math.random() * 0.01 - 0.005);
      setGps({
        lat: Number(defaultLat.toFixed(6)),
        lng: Number(defaultLng.toFixed(6)),
        loading: false,
        error: null,
      });
      return;
    }

    if (!navigator.geolocation) {
      setGps({
        lat: 28.6139,
        lng: 77.2090,
        loading: false,
        error: 'GPS hardware not available. Default ward coordinates applied.',
      });
      return;
    }

    setGps({ lat: null, lng: null, loading: true, error: null });

    // Attempt 1: Fast low/high accuracy fetch with 6s timeout
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGps({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          loading: false,
          error: null,
        });
      },
      (error) => {
        // Retry with low accuracy if high accuracy timed out
        navigator.geolocation.getCurrentPosition(
          (fallbackPos) => {
            setGps({
              lat: fallbackPos.coords.latitude,
              lng: fallbackPos.coords.longitude,
              loading: false,
              error: null,
            });
          },
          (err2) => {
            let msg = 'GPS request timed out or was disabled by browser/iframe.';
            if (err2.code === 1) msg = 'GPS permission denied by browser.';
            if (err2.code === 2) msg = 'GPS signal unavailable.';
            
            // Auto-apply fallback after timeout so user is never blocked
            const fallbackLat = 28.6139 + (Math.random() * 0.008 - 0.004);
            const fallbackLng = 77.2090 + (Math.random() * 0.008 - 0.004);

            setGps({
              lat: Number(fallbackLat.toFixed(6)),
              lng: Number(fallbackLng.toFixed(6)),
              loading: false,
              error: `${msg} (Auto-applied Ward Location Coordinates as fallback)`,
            });
          },
          { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 30000 }
    );
  };

  // Start Camera Stream
  const handleStartCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert('Could not access camera. Please check browser permissions or upload a photo instead.');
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
    return () => {
      stopCamera();
    };
  }, []);

  // Capture Frame from Video
  const handleCapturePhoto = () => {
    if (!videoRef.current || !videoRef.current.videoWidth) {
      alert('Camera is not ready yet.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setImagePreview(dataUrl);
      stopCamera();
    }
  };

  // File Upload Handling
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImagePreview(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Handler with Smart Duplicate Detection & Priority Escalation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (gps.lat === null || gps.lng === null) {
      alert('📍 Please capture your GPS location before submitting the grievance.');
      return;
    }

    // Duplicate Detection Logic:
    // Matches complaints in same category, similar area name, and within 1km
    const duplicates = complaints.filter(
      (c) =>
        c.category.toLowerCase() === category.toLowerCase() &&
        (c.area.toLowerCase().includes(area.toLowerCase()) || area.toLowerCase().includes(c.area.toLowerCase())) &&
        calculateDistance(gps.lat, gps.lng, c.latitude, c.longitude) < 1.0
    );

    const newReportCount = duplicates.length + 1;
    const newPriority = determinePriority(newReportCount);

    const newComplaint: Complaint = {
      id: `JS-${Date.now()}`,
      citizen: user.mobile,
      citizenName: user.name,
      category,
      area,
      description,
      latitude: gps.lat,
      longitude: gps.lng,
      image: imagePreview || undefined,
      status: 'Pending',
      priority: newPriority,
      reports: newReportCount,
      createdAt: formatTimestamp(),
    };

    // Update report count and priority across all existing duplicates
    const updatedComplaints = complaints.map((c) => {
      const isDup = duplicates.some((d) => d.id === c.id);
      if (isDup) {
        return {
          ...c,
          reports: newReportCount,
          priority: newPriority,
        };
      }
      return c;
    });

    const finalComplaintsList = [newComplaint, ...updatedComplaints];

    onSubmit(newComplaint, finalComplaintsList);

    alert(
      `✅ Grievance Submitted Successfully!\n\n` +
        `Complaint ID: ${newComplaint.id}\n` +
        `Priority Level: ${newPriority}\n` +
        `Citizens Reporting this issue: ${newReportCount}`
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="border-b border-slate-200 pb-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
            📄 Lodge Civic Grievance / शिकायत दर्ज करें
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Fill in the details below. GPS and photo evidence help field teams resolve issues faster.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Category & Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Problem Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-[#00695c] focus:ring-2 focus:ring-[#00695c]/20 outline-none transition-all"
              >
                <option value="">Select Problem Category</option>
                <option value="Road Pothole">Road Pothole</option>
                <option value="Damaged Road">Damaged Road</option>
                <option value="Garbage Accumulation">Garbage Accumulation</option>
                <option value="Broken Street Light">Broken Street Light</option>
                <option value="Water Leakage">Water Leakage</option>
                <option value="Drainage Blockage">Drainage Blockage</option>
                <option value="Waterlogging">Waterlogging</option>
                <option value="Fallen Tree">Fallen Tree</option>
                <option value="Damaged Traffic Sign">Damaged Traffic Sign</option>
                <option value="Other">Other Civic Issue</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Area / Ward Name *
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. MG Road, Ward 14"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-[#00695c] focus:ring-2 focus:ring-[#00695c]/20 outline-none transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Problem Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue in detail (location landmarks, severity, hazards)..."
              required
              rows={4}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-[#00695c] focus:ring-2 focus:ring-[#00695c]/20 outline-none transition-all"
            />
          </div>

          {/* GPS Section */}
          <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#00695c]" /> 📍 GPS Location Capture *
              </label>
              {gps.lat && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> GPS Verified
                </span>
              )}
            </div>

            {gps.loading && (
              <div className="text-xs text-blue-700 flex items-center gap-2 font-medium">
                <RefreshCw className="w-4 h-4 animate-spin text-blue-600" /> Getting current GPS location...
              </div>
            )}

            {gps.error && (
              <div className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{gps.error}</span>
              </div>
            )}

            {gps.lat && gps.lng ? (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs space-y-1">
                <div className="font-bold text-emerald-900">Captured Location Coordinates:</div>
                <div className="font-mono text-slate-700">Latitude: {gps.lat.toFixed(6)} | Longitude: {gps.lng.toFixed(6)}</div>
                <a
                  href={`https://www.google.com/maps?q=${gps.lat},${gps.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[#00695c] font-semibold hover:underline mt-1"
                >
                  🗺️ Preview on Google Maps
                </a>
              </div>
            ) : (
              <div className="text-xs text-slate-500">
                Click below to capture your real-time GPS location coordinates.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleGetGPS(false)}
                className="px-4 py-2 bg-[#00695c] hover:bg-[#005b4d] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-2 active:scale-95"
              >
                <MapPin className="w-4 h-4" />
                <span>{gps.lat ? 'Recapture Live GPS' : 'Get Current Location'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleGetGPS(true)}
                className="px-3.5 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
                title="Use instant Ward coordinates if satellite GPS times out"
              >
                <span>📍 Auto-Set Ward Coordinates (Fallback)</span>
              </button>
            </div>
          </div>

          {/* Photo Evidence Section */}
          <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              📷 Photo Evidence
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={handleStartCamera}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
                >
                  <Camera className="w-4 h-4" /> Open Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" /> Stop Camera
                </button>
              )}

              <label className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5">
                <Upload className="w-4 h-4" /> Upload File
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {/* Video Feed */}
            {cameraActive && (
              <div className="space-y-2 mt-3">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full max-h-64 object-cover rounded-xl bg-black border border-slate-300"
                ></video>
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow transition-all flex items-center justify-center gap-2"
                >
                  <Camera className="w-4 h-4" /> Capture Photo Frame
                </button>
              </div>
            )}

            {/* Preview Image */}
            {imagePreview && (
              <div className="mt-3 relative inline-block">
                <div className="text-[11px] font-bold text-slate-600 mb-1">Photo Preview:</div>
                <img
                  src={imagePreview}
                  alt="Complaint photo preview"
                  className="max-h-48 rounded-xl border-2 border-[#00695c] shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setImagePreview('')}
                  className="absolute top-6 right-2 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 shadow"
                  title="Remove Image"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full py-3.5 px-6 bg-gradient-to-r from-[#00695c] to-[#004d40] hover:from-[#00796b] hover:to-[#005b4d] text-white text-sm sm:text-base font-extrabold rounded-xl shadow-lg transition-all duration-200 active:scale-[0.99] flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            <span>Submit Grievance / शिकायत दर्ज करें</span>
          </button>
        </form>
      </div>
    </div>
  );
};
