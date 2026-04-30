import { useEffect, useState } from "react";
import { LoaderCircle, MapPin, Search, X } from "lucide-react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, useMapEvents } from "react-leaflet";

import api from "../api/axios";


function getErrorMessage(error) {
  return error?.response?.data?.message || "Unable to work with map locations right now.";
}


function MapViewport({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center?.latitude !== undefined && center?.longitude !== undefined) {
      map.setView([center.latitude, center.longitude], 17);
    }
  }, [center, map]);

  return null;
}


function MapClickSelector({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng);
    }
  });

  return null;
}


export default function LocationPickerModal({
  open,
  onClose,
  initialCenter,
  initialLocationName,
  onConfirm,
}) {
  const [query, setQuery] = useState(initialLocationName || "");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState("");
  const [helper, setHelper] = useState(
    "Search for a place or click directly on the map to pin the classroom."
  );
  const [selectedLocation, setSelectedLocation] = useState(
    initialCenter
      ? {
          display_name: initialLocationName || "Selected location",
          latitude: Number(initialCenter.latitude),
          longitude: Number(initialCenter.longitude)
        }
      : null
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    setQuery(initialLocationName || "");
    setResults([]);
    setError("");
    setHelper("Search for a place or click directly on the map to pin the classroom.");
    setSelectedLocation(
      initialCenter
        ? {
            display_name: initialLocationName || "Selected location",
            latitude: Number(initialCenter.latitude),
            longitude: Number(initialCenter.longitude)
          }
        : null
    );
  }, [open, initialCenter, initialLocationName]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 3) {
      setResults([]);
      setSearching(false);
      return undefined;
    }

    const timeoutId = window.setTimeout(async () => {
      setSearching(true);
      setError("");

      try {
        const response = await api.get("/api/subjects/location-search", {
          params: { q: trimmedQuery }
        });
        const options = response.data.data || [];
        setResults(options);
        setHelper(
          options.length
            ? "Choose one of the suggested locations or click a spot on the map."
            : "No search matches found yet. Try a broader place name."
        );
      } catch (requestError) {
        setResults([]);
        setError(getErrorMessage(requestError));
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [open, query]);

  const handlePickResult = (result) => {
    setSelectedLocation(result);
    setResults([]);
    setQuery(result.display_name);
    setHelper("Location selected from the search list.");
    setError("");
  };

  const handleMapPick = async (latlng) => {
    setResolving(true);
    setError("");

    try {
      const response = await api.get("/api/subjects/location-reverse", {
        params: {
          latitude: latlng.lat,
          longitude: latlng.lng
        }
      });
      const resolvedLocation = response.data.data;
      setSelectedLocation(resolvedLocation);
      setQuery(resolvedLocation.display_name);
      setHelper("Location selected directly from the map.");
      setResults([]);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setResolving(false);
    }
  };

  const handleConfirm = () => {
    if (!selectedLocation) {
      setError("Select a location from search results or click directly on the map.");
      return;
    }

    onConfirm(selectedLocation);
  };

  if (!open) {
    return null;
  }

  const mapCenter = selectedLocation || initialCenter || { latitude: 19.07283, longitude: 72.88261 };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="glass-card w-full max-w-6xl overflow-hidden p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan/80">Location Picker</p>
            <h3 className="mt-2 font-heading text-3xl font-bold text-white">Choose the classroom zone on a map</h3>
            <p className="mt-2 max-w-2xl text-sm text-slate-300/80">
              Search by place name or click directly on the map to pin the location for this subject.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-white/10 bg-white/5 p-3 text-white transition hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
          <section className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="input-shell pl-11"
                placeholder="Search a building, lab, campus, or address"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {searching || resolving ? (
                <LoaderCircle className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-cyan" />
              ) : null}
            </div>

            <div className="rounded-2xl border border-cyan/15 bg-cyan/10 px-4 py-3 text-sm text-cyan">
              {helper}
            </div>

            {error ? (
              <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            ) : null}

            <div className="space-y-3 rounded-3xl border border-white/10 bg-slate-950/50 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <MapPin className="h-4 w-4 text-cyan" />
                Selected location
              </div>

              {selectedLocation ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-medium text-white">{selectedLocation.display_name}</p>
                  <p className="mt-2 text-sm text-slate-300">
                    Latitude: {selectedLocation.latitude}
                  </p>
                  <p className="text-sm text-slate-300">Longitude: {selectedLocation.longitude}</p>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-400">
                  No location selected yet.
                </div>
              )}
            </div>

            {results.length ? (
              <div className="max-h-72 space-y-2 overflow-y-auto rounded-3xl border border-white/10 bg-slate-950/60 p-3">
                {results.map((result) => (
                  <button
                    key={`${result.display_name}-${result.latitude}-${result.longitude}`}
                    type="button"
                    onClick={() => handlePickResult(result)}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-electric/50 hover:bg-white/10"
                  >
                    <p className="text-sm font-medium text-white">{result.display_name}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {result.latitude}, {result.longitude}
                    </p>
                  </button>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleConfirm} className="primary-button">
                Use This Location
              </button>
              <button type="button" onClick={onClose} className="secondary-button">
                Cancel
              </button>
            </div>
          </section>

          <section className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/70">
            <div className="h-[540px]">
              <MapContainer
                center={[Number(mapCenter.latitude), Number(mapCenter.longitude)]}
                zoom={17}
                scrollWheelZoom
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapViewport center={mapCenter} />
                <MapClickSelector onSelect={handleMapPick} />
                {selectedLocation ? (
                  <CircleMarker
                    center={[Number(selectedLocation.latitude), Number(selectedLocation.longitude)]}
                    pathOptions={{ color: "#06b6d4", fillColor: "#3b82f6", fillOpacity: 0.8 }}
                    radius={10}
                  >
                    <Popup>{selectedLocation.display_name}</Popup>
                  </CircleMarker>
                ) : null}
              </MapContainer>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
