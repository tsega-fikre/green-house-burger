import { useState, useCallback } from 'react';
import { MapPin, Navigation, Loader, CheckCircle, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

/**
 * LocationPicker
 * ─────────────
 * Uses browser Geolocation + free Nominatim reverse-geocoding.
 * No API key, no external map library.
 *
 * Props:
 *   value    : string  – current address text
 *   onChange : fn(address: string, coords?: {lat, lng})
 */
export default function LocationPicker({ value, onChange }) {
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);

  const detectLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setCoords({ lat, lng });
        try {
          // Free reverse geocoding via Nominatim (no API key)
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const address = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          onChange(address, { lat, lng });
          toast.success('📍 Location detected!');
        } catch {
          // Fallback to raw coordinates if Nominatim fails
          const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          onChange(fallback, { lat, lng });
          toast.success('📍 Location set using coordinates');
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error('Location access denied. Please enter your address manually.');
        } else {
          toast.error('Could not get your location. Please enter it manually.');
        }
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  }, [onChange]);

  const openMap = () => {
    if (coords) {
      setMapOpen(true);
    } else {
      toast('📍 Use "Detect My Location" first to pin on map', { icon: 'ℹ️' });
    }
  };

  return (
    <div className="space-y-2">
      {/* Text input */}
      <div className="relative">
        <MapPin size={16} className="absolute left-3.5 top-3.5 text-green-500 flex-shrink-0" />
        <input
          className="w-full pl-10 pr-4 py-3 border-2 border-green-200/50 rounded-xl focus:ring-4 focus:ring-green-200 focus:border-green-400 outline-none transition-all text-gray-700"
          placeholder="Delivery address *"
          value={value}
          onChange={(e) => onChange(e.target.value, null)}
        />
        {value && (
          <button
            type="button"
            onClick={() => { onChange('', null); setCoords(null); }}
            className="absolute right-3 top-3 p-0.5 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={detectLocation}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-green-200 text-green-700 font-semibold text-sm hover:bg-green-50 transition-all disabled:opacity-50"
        >
          {loading ? (
            <Loader size={15} className="animate-spin" />
          ) : (
            <Navigation size={15} />
          )}
          {loading ? 'Detecting...' : 'Detect My Location'}
        </button>

        {coords && (
          <button
            type="button"
            onClick={openMap}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-blue-200 text-blue-600 font-semibold text-sm hover:bg-blue-50 transition-all"
          >
            <MapPin size={15} />
            View Map
          </button>
        )}
      </div>

      {/* Coordinates pill if detected */}
      {coords && (
        <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-green-50 border border-green-100 rounded-lg px-3 py-1.5">
          <CheckCircle size={12} className="text-green-500" />
          <span>
            GPS: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </span>
        </div>
      )}

      {/* Map modal — OpenStreetMap iframe, no API key needed */}
      {mapOpen && coords && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-green-600" />
                <span className="font-semibold text-gray-800 text-sm">Your Delivery Location</span>
              </div>
              <button
                onClick={() => setMapOpen(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            {/* OSM iframe */}
            <iframe
              title="Delivery Location"
              width="100%"
              height="320"
              frameBorder="0"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.005},${coords.lat - 0.005},${coords.lng + 0.005},${coords.lat + 0.005}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
              className="block"
            />

            {/* Address display */}
            <div className="px-5 py-4">
              <p className="text-xs text-gray-500 mb-1">Detected address</p>
              <p className="text-sm font-medium text-gray-800 leading-snug">{value}</p>
            </div>

            <div className="px-5 pb-4">
              <button
                onClick={() => setMapOpen(false)}
                className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors text-sm"
              >
                ✓ Confirm This Location
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
