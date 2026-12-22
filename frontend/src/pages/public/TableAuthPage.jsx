import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { QrCode, KeyRound, CheckCircle, AlertCircle, Leaf, ArrowRight, Utensils, Camera } from 'lucide-react';
import { toast } from 'react-hot-toast';
import jsQR from 'jsqr';
import api from '../../lib/api.js';
import { useAuthStore } from '../../store/auth.store.js';

const STAFF_ROLES = ['ADMIN', 'WAITER', 'KITCHEN', 'DRIVER'];
const STAFF_DASHBOARD = { ADMIN: '/admin', WAITER: '/waiter', KITCHEN: '/kitchen', DRIVER: '/driver' };

// Session TTL: 3 hours
const SESSION_TTL_MS = 3 * 60 * 60 * 1000;

function saveTableSession(table, method, qrToken) {
  const session = {
    qrToken: qrToken || table.qrToken,
    tableNumber: table.number,
    tableCode: table.tableCode,
    tableId: table.id,
    waiterId: table.waiterId,
    waiterName: table.waiter?.name,
    method,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  sessionStorage.setItem('tableSession', JSON.stringify(session));
  return session;
}

export function getTableSession() {
  try {
    const raw = sessionStorage.getItem('tableSession');
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (Date.now() > session.expiresAt) {
      sessionStorage.removeItem('tableSession');
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export default function TableAuthPage() {
  const { qrToken } = useParams();
  const navigate = useNavigate();
  const [manualCode, setManualCode] = useState('');
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState('');
  const [scannerActive, setScannerActive] = useState(false);

  const { user } = useAuthStore();

  // Staff members should never land here — send them to their dashboard
  if (user && STAFF_ROLES.includes(user.role)) {
    return <Navigate to={STAFF_DASHBOARD[user.role] || '/'} replace />;
  }

  // QR path: auto-verify token from URL
  const { data: qrTable, isLoading: qrLoading, error: qrError } = useQuery({
    queryKey: ['table-qr', qrToken],
    queryFn: () => api.get(`/tables/qr/${qrToken}`).then((r) => r.data),
    enabled: !!qrToken,
    retry: false,
  });

  useEffect(() => {
    if (qrTable) {
      // Block entry if table is occupied by someone else
      if (qrTable.status === 'OCCUPIED') {
        // Don't save session — just show occupied state (handled in render)
        return;
      }
      saveTableSession(qrTable, 'qr', qrToken);
      const timer = setTimeout(() => navigate(`/table/${qrToken}/order`), 1800);
      return () => clearTimeout(timer);
    }
  }, [qrTable, qrToken, navigate]);

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    // Normalize: strip spaces and dashes for lookup
    const code = manualCode.trim().toUpperCase();
    if (!code || code.replace(/[^A-Z0-9]/g, '').length < 4) {
      setManualError('Please enter a valid table code (e.g. GH-T02)');
      return;
    }
    setManualLoading(true);
    setManualError('');
    try {
      const { data: table } = await api.get(`/tables/code/${encodeURIComponent(code)}`);
      saveTableSession(table, 'code', table.qrToken);
      toast.success(`✅ Welcome to Table ${table.number}!`);
      navigate(`/table/${table.qrToken}/order`);
    } catch (err) {
      setManualError(err.response?.data?.message || 'Invalid table code. Please try again.');
    } finally {
      setManualLoading(false);
    }
  };

  if (!qrToken) {
    return (
      <ManualEntryScreen
        manualCode={manualCode}
        setManualCode={setManualCode}
        manualLoading={manualLoading}
        manualError={manualError}
        onSubmit={handleManualSubmit}
        scannerActive={scannerActive}
        setScannerActive={setScannerActive}
      />
    );
  }

  if (qrLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-[#006633] border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-[#006633] font-semibold text-lg">Verifying your table…</p>
          <p className="text-gray-400 text-sm mt-1">Please wait a moment</p>
        </div>
      </div>
    );
  }

  if (qrError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl shadow-red-100 border border-red-100 p-10 max-w-md w-full text-center animate-fadeInUp">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <AlertCircle size={40} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">Invalid QR Code</h2>
          <p className="text-gray-500 text-sm mb-8">
            This QR code is not recognised. Enter your table code manually instead.
          </p>

          <div className="bg-[#f8faf8] rounded-2xl p-5 border border-[#006633]/10">
            <p className="text-sm font-semibold text-gray-600 mb-3 flex items-center justify-center gap-2">
              <KeyRound size={16} className="text-[#006633]" />
              Enter Table Code
            </p>
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                type="text"
                maxLength={7}
                autoFocus
                className="flex-1 px-4 py-3 bg-white border-2 border-[#006633]/20 rounded-xl focus:border-[#006633] focus:ring-4 focus:ring-[#006633]/10 outline-none text-center text-xl font-bold tracking-widest uppercase text-[#006633]"
                placeholder="GH-T02"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              />
              <button
                type="submit"
                disabled={manualLoading}
                className="px-5 py-3 bg-[#006633] text-white rounded-xl font-bold hover:bg-[#004d26] transition-colors shadow-lg shadow-[#006633]/20 disabled:opacity-50"
              >
                {manualLoading
                  ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin block" />
                  : <ArrowRight size={20} />}
              </button>
            </form>
            {manualError && (
              <p className="text-xs text-red-500 mt-2 flex items-center justify-center gap-1">
                <AlertCircle size={12} /> {manualError}
              </p>
            )}
          </div>

          <button onClick={() => navigate('/')} className="mt-6 text-sm text-gray-400 hover:text-[#006633] transition-colors">
            ← Back to Home
          </button>
        </div>
        <Styles />
      </div>
    );
  }

  // QR valid — check if occupied first
  if (qrTable?.status === 'OCCUPIED') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl shadow-orange-100 border border-orange-200 p-10 max-w-md w-full text-center animate-fadeInUp">
          <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <span className="text-5xl">🚫</span>
          </div>
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">Table Occupied</h2>
          <p className="text-gray-500 text-sm mb-2">
            <span className="font-bold text-orange-600">Table {qrTable.number}</span> is currently occupied by another customer.
          </p>
          <p className="text-gray-400 text-xs mb-8">
            Please wait until the table is free, or ask your waiter for assistance.
          </p>
          <button onClick={() => navigate('/')} className="px-6 py-3 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors shadow-lg shadow-[#006633]/20 font-semibold">
            ← Back to Home
          </button>
        </div>
        <Styles />
      </div>
    );
  }

  // QR valid — welcome screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#006633] via-[#00552a] to-[#004d26] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />

      <div className="text-center text-white animate-fadeInUp">
        <div className="relative inline-block mb-6">
          <div className="w-28 h-28 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl mx-auto">
            <CheckCircle size={56} className="text-green-300" />
          </div>
          <div className="absolute -top-3 -right-3 w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-xl animate-bounce shadow-lg">
            ⭐
          </div>
        </div>

        <div className="mb-2 flex items-center justify-center gap-2">
          <Leaf size={16} className="text-green-300" />
          <span className="text-green-200 text-sm font-medium">Green House Burger</span>
        </div>
        <h1 className="text-4xl font-extrabold mb-1">Welcome!</h1>
        <div className="text-6xl font-extrabold text-yellow-300 my-3">
          Table {String(qrTable?.number).padStart(2, '0')}
        </div>

        {/* Table code badge */}
        {qrTable?.tableCode && (
          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/20 rounded-xl px-4 py-2 mb-3">
            <KeyRound size={14} className="text-green-300" />
            <span className="font-mono font-bold text-white tracking-widest">{qrTable.tableCode}</span>
          </div>
        )}

        {qrTable?.waiter && (
          <p className="text-green-200 text-base mb-4">
            👨‍🍳 Your waiter: <span className="text-white font-bold">{qrTable.waiter.name}</span>
          </p>
        )}

        {/* Session expiry notice */}
        <p className="text-green-300/70 text-xs mb-5">Session valid for 3 hours</p>

        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-8 py-4 inline-flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin" />
          <span className="text-green-100 text-sm font-medium">Loading your menu…</span>
        </div>
      </div>
      <Styles />
    </div>
  );
}

// ── Manual entry + QR scanner screen ─────────────────────────────────────────
function ManualEntryScreen({ manualCode, setManualCode, manualLoading, manualError, onSubmit, scannerActive, setScannerActive }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraError, setCameraError] = useState('');
  const streamRef = useRef(null);
  const rafRef = useRef(null);       // requestAnimationFrame id
  const navigate = useNavigate();

  const stopScanner = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScannerActive(false);
  }, [setScannerActive]);

  // Decode loop — runs on every animation frame while scanner is active
  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(tick);
      return;
    }
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });

    if (code?.data) {
      // The QR encodes the full URL: http://localhost:5173/table/<qrToken>
      // Extract the token — last path segment
      try {
        const url = new URL(code.data);
        const parts = url.pathname.split('/').filter(Boolean);
        // Expected pattern: /table/<qrToken>  (or /table/<qrToken>/order)
        const tableIdx = parts.indexOf('table');
        const token = tableIdx !== -1 ? parts[tableIdx + 1] : null;
        if (token) {
          stopScanner();
          toast.success('📷 QR code detected!');
          navigate(`/table/${token}`);
          return;
        }
      } catch {
        // Not a valid URL — try using the raw value as a table code
        const raw = code.data.trim().toUpperCase();
        if (raw.length >= 4) {
          stopScanner();
          toast.success('📷 QR code detected!');
          navigate(`/table/${raw}`);
          return;
        }
      }
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [navigate, stopScanner]);

  const startScanner = async () => {
    setCameraError('');
    setScannerActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          rafRef.current = requestAnimationFrame(tick);
        };
      }
    } catch {
      setCameraError('Camera access denied. Please allow camera or enter the code manually.');
      setScannerActive(false);
    }
  };

  useEffect(() => () => stopScanner(), [stopScanner]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#006633]/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#006633]/5 rounded-full blur-3xl" />

      <div className="bg-white rounded-3xl shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 w-full max-w-sm animate-fadeInUp relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#006633] via-[#004d26] to-[#006633]" />

        <div className="p-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xl shadow-[#006633]/20">
            <Utensils size={36} className="text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-800 mb-1">Dine In</h1>
          <p className="text-gray-500 text-sm mb-6">
            Scan your table QR code or enter the table code
          </p>

          {/* QR Scanner */}
          {!scannerActive ? (
            <button
              onClick={startScanner}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-[#006633] to-[#004d26] text-white font-bold rounded-2xl shadow-lg shadow-[#006633]/20 hover:scale-[1.02] transition-all duration-200 mb-4"
            >
              <Camera size={20} />
              📷 Scan QR Code
            </button>
          ) : (
            <div className="mb-4">
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#006633]/30 aspect-square bg-black">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                {/* Hidden canvas used for frame decoding */}
                <canvas ref={canvasRef} className="hidden" />
                {/* Scanner overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-48 border-2 border-white/70 rounded-xl relative">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#006633] rounded-tl" />
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#006633] rounded-tr" />
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#006633] rounded-bl" />
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#006633] rounded-br" />
                    {/* Scanning line */}
                    <div className="absolute inset-x-0 top-1/2 h-0.5 bg-[#006633]/70 animate-scan" />
                  </div>
                </div>
                <p className="absolute bottom-3 inset-x-0 text-center text-white/80 text-xs">
                  Point at the QR code on your table
                </p>
              </div>
              {cameraError && (
                <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                  <AlertCircle size={12} /> {cameraError}
                </p>
              )}
              <button
                onClick={stopScanner}
                className="mt-2 text-xs text-gray-400 hover:text-[#006633] transition-colors"
              >
                Cancel scanner
              </button>
            </div>
          )}

          {/* Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-white text-gray-400 text-xs">or enter table code</span>
            </div>
          </div>

          {/* Manual code input */}
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <input
                type="text"
                maxLength={7}
                autoComplete="off"
                className="w-full px-4 py-3.5 bg-[#f8faf8] border-2 border-[#006633]/20 rounded-xl focus:border-[#006633] focus:ring-4 focus:ring-[#006633]/10 outline-none text-center text-2xl font-bold tracking-widest uppercase text-[#006633] placeholder-[#006633]/20"
                placeholder="GH-T02"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              />
              {manualError && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                  <AlertCircle size={12} /> {manualError}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={manualLoading || !manualCode.trim()}
              className="w-full py-3.5 bg-[#006633] text-white font-bold rounded-2xl shadow-lg shadow-[#006633]/20 hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:hover:scale-100"
            >
              {manualLoading
                ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><ArrowRight size={18} /> Continue</>}
            </button>
          </form>

          <p className="text-xs text-gray-400 mt-4">
            The table code is printed on your table card, e.g.{' '}
            <span className="font-bold text-[#006633]">GH-T02</span>
          </p>
        </div>

        <div className="border-t border-[#006633]/10 px-8 py-4 bg-[#f8faf8] flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Leaf size={12} className="text-[#006633]" />
            <span>Green House Burger</span>
          </div>
          <a href="/" className="text-xs text-gray-400 hover:text-[#006633] transition-colors">
            ← Home
          </a>
        </div>
      </div>
      <Styles />
    </div>
  );
}

function Styles() {
  return (
    <style jsx>{`
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes scan {
        0%, 100% { transform: translateY(-60px); }
        50% { transform: translateY(60px); }
      }
      .animate-fadeInUp { animation: fadeInUp 0.6s ease-out forwards; }
      .animate-scan { animation: scan 1.5s ease-in-out infinite; }
    `}</style>
  );
}
