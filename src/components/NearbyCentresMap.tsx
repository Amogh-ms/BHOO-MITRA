import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Radio,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { LatLngPoint, TestingCentre } from '../types/models';

const INDIA_DEFAULT_CENTER: LatLngPoint = { lat: 20.5937, lng: 78.9629 };
const ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

interface LiveLocationPoint extends LatLngPoint {
  accuracy?: number;
  updatedAt: string;
}

interface SearchedLocation {
  label: string;
  point: LatLngPoint;
}

interface LivePlaceCentre {
  id: string;
  name: string;
  address: string;
  phone: string;
  googleMapsUri: string;
  lat: number;
  lng: number;
}

type MapClickMode = 'none' | 'origin' | 'farm';

function useAdvancedMarkerRef() {
  const [marker, setMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const refCallback = useCallback((m: google.maps.marker.AdvancedMarkerElement | null) => {
    setMarker(m);
  }, []);
  return [refCallback, marker] as const;
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err instanceof Error ? err.message : err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429')
  );
}

function parseLatLngInput(raw: string): LatLngPoint | null {
  const match = raw
    .trim()
    .match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function haversineKm(a: LatLngPoint, b: LatLngPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  return `${km.toFixed(1)} km away`;
}

function useAutocompleteSuggestions(inputString: string) {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const trimmed = inputString.trim();

  useEffect(() => {
    if (!placesLib) return;
    if (trimmed.length < 2 || parseLatLngInput(trimmed)) {
      lastFetchedKeyRef.current = null;
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const requestKey = trimmed;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      setIsLoading(true);

      const req: google.maps.places.AutocompleteRequest = {
        input: trimmed,
        includedRegionCodes: ['in'],
        sessionToken: sessionTokenRef.current,
      };
      Object.assign(req, { internalUsageAttributionIds: [ATTRIBUTION_ID] });

      AutocompleteSuggestion.fetchAutocompleteSuggestions(req)
        .then((res: { suggestions: google.maps.places.AutocompleteSuggestion[] }) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res.suggestions);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          completed = true;
          setSuggestions([]);
          setIsLoading(false);
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed && lastFetchedKeyRef.current === requestKey) {
        lastFetchedKeyRef.current = null;
        setIsLoading(false);
      }
    };
  }, [placesLib, trimmed]);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null;
    lastFetchedKeyRef.current = null;
    setSuggestions([]);
  }, []);

  return { suggestions, isLoading, resetSession };
}

const DemoCentreMarker: React.FC<{
  centre: TestingCentre;
  isSelected: boolean;
  onSelect: (centre: TestingCentre | null) => void;
  onBookCentre: (id: string, name: string) => void;
  getDirectionsLabel: string;
  selectForBookingLabel: string;
  demoBadgeLabel: string;
  distanceKm?: number;
}> = ({
  centre,
  isSelected,
  onSelect,
  onBookCentre,
  getDirectionsLabel,
  selectForBookingLabel,
  demoBadgeLabel,
  distanceKm,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: centre.lat, lng: centre.lng }}
        onClick={() => onSelect(isSelected ? null : centre)}
        title={centre.name}
      >
        <Pin
          background={isSelected ? '#8B5E3C' : '#1B4D3E'}
          borderColor="#FFFFFF"
          glyphColor="#FFFFFF"
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={300} onCloseClick={() => onSelect(null)}>
          <div className="p-1 space-y-2 text-[#14221B]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                {demoBadgeLabel}
              </span>
              {typeof distanceKm === 'number' && (
                <span className="text-[11px] font-semibold text-[#1B4D3E] tabular-nums">
                  {formatDistance(distanceKm)}
                </span>
              )}
            </div>
            <h4 className="text-sm font-bold leading-snug">{centre.name}</h4>
            <p className="text-xs text-[#4E6156]">
              {centre.address}, {centre.district}, {centre.state} - {centre.pincode}
            </p>
            <p className="text-xs text-[#4E6156] tabular-nums">
              {centre.phone} · {centre.hours}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${centre.lat},${centre.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 text-xs font-semibold border border-[#1B4D3E] text-[#1B4D3E] rounded-md hover:bg-[#F3F6F1]"
              >
                {getDirectionsLabel}
              </a>
              <button
                type="button"
                onClick={() => onBookCentre(centre.id, centre.name)}
                className="px-2.5 py-1.5 text-xs font-semibold bg-[#1B4D3E] text-white rounded-md hover:bg-[#143D30] cursor-pointer"
              >
                {selectForBookingLabel}
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const LivePlaceMarker: React.FC<{
  place: LivePlaceCentre;
  isSelected: boolean;
  onSelect: (place: LivePlaceCentre | null) => void;
  onBookCentre: (id: string, name: string) => void;
  getDirectionsLabel: string;
  selectForBookingLabel: string;
  distanceKm?: number;
}> = ({
  place,
  isSelected,
  onSelect,
  onBookCentre,
  getDirectionsLabel,
  selectForBookingLabel,
  distanceKm,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: place.lat, lng: place.lng }}
        onClick={() => onSelect(isSelected ? null : place)}
        title={place.name}
      >
        <Pin
          background={isSelected ? '#8B5E3C' : '#0F766E'}
          borderColor="#FFFFFF"
          glyphColor="#D1FAE5"
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={300} onCloseClick={() => onSelect(null)}>
          <div className="p-1 space-y-2 text-[#14221B]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-teal-900 bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded">
                Google Maps Live Result
              </span>
              {typeof distanceKm === 'number' && (
                <span className="text-[11px] font-semibold text-[#0F766E] tabular-nums">
                  {formatDistance(distanceKm)}
                </span>
              )}
            </div>
            <h4 className="text-sm font-bold leading-snug">{place.name}</h4>
            {place.address && <p className="text-xs text-[#4E6156]">{place.address}</p>}
            {place.phone && (
              <p className="text-xs text-[#4E6156] tabular-nums">{place.phone}</p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 text-xs font-semibold border border-[#1B4D3E] text-[#1B4D3E] rounded-md hover:bg-[#F3F6F1]"
              >
                {getDirectionsLabel}
              </a>
              {place.googleMapsUri && (
                <a
                  href={place.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 text-xs font-semibold border border-[#CBD8C9] text-[#4E6156] rounded-md hover:bg-[#F3F6F1]"
                >
                  Google Maps
                </a>
              )}
              <button
                type="button"
                onClick={() => onBookCentre(place.id, place.name)}
                className="px-2.5 py-1.5 text-xs font-semibold bg-[#1B4D3E] text-white rounded-md hover:bg-[#143D30] cursor-pointer"
              >
                {selectForBookingLabel}
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const LiveUserLocationMarker: React.FC<{
  location: LiveLocationPoint;
  isOpen: boolean;
  onToggle: () => void;
  onSaveAsFarm: (pt: LatLngPoint) => void;
  onSearchAround: (pt: LatLngPoint) => void;
}> = ({ location, isOpen, onToggle, onSaveAsFarm, onSearchAround }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: location.lat, lng: location.lng }}
        onClick={onToggle}
        title="Your Live Location"
      >
        <div className="relative flex items-center justify-center">
          <span className="absolute w-8 h-8 rounded-full bg-sky-500/25 animate-ping" />
          <span className="relative w-4 h-4 rounded-full bg-sky-600 border-2 border-white shadow-md" />
        </div>
      </AdvancedMarker>

      {isOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={270} onCloseClick={onToggle}>
          <div className="p-1 space-y-2 text-[#14221B]">
            <div className="text-xs font-bold text-sky-900">Your Live Location</div>
            <div className="text-[11px] font-mono text-[#4E6156] tabular-nums">
              {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
              {typeof location.accuracy === 'number' && (
                <span> (±{Math.round(location.accuracy)} m)</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onSearchAround({ lat: location.lat, lng: location.lng })}
                className="px-2.5 py-1 text-[11px] font-semibold bg-[#1B4D3E] text-white rounded cursor-pointer"
              >
                Find Nearby Labs
              </button>
              <button
                type="button"
                onClick={() => onSaveAsFarm({ lat: location.lat, lng: location.lng })}
                className="px-2.5 py-1 text-[11px] font-semibold border border-[#8B5E3C] text-[#5C3D26] rounded cursor-pointer"
              >
                Set as Farm Pin
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const CentresInteractiveWorkspace: React.FC = () => {
  const {
    centres,
    t,
    draftLandLocation,
    setDraftLandLocation,
    setDraftCentreId,
    setDraftCentreName,
    navigate,
  } = useApp();

  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const status = useApiLoadingStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [searchingLabs, setSearchingLabs] = useState(false);

  const [farmerLocation, setFarmerLocation] = useState<LiveLocationPoint | null>(null);
  const [liveMarkerOpen, setLiveMarkerOpen] = useState(false);
  const [liveTracking, setLiveTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  const [searchedLocation, setSearchedLocation] = useState<SearchedLocation | null>(null);
  const [clickMode, setClickMode] = useState<MapClickMode>('none');
  const [panTarget, setPanTarget] = useState<{ center: LatLngPoint; zoom: number } | null>(null);

  const [livePlaces, setLivePlaces] = useState<LivePlaceCentre[]>([]);
  const [placesNotice, setPlacesNotice] = useState<string | null>(null);
  const [selectedDemoCentre, setSelectedDemoCentre] = useState<TestingCentre | null>(null);
  const [selectedLivePlace, setSelectedLivePlace] = useState<LivePlaceCentre | null>(null);
  const [directoryTab, setDirectoryTab] = useState<'all' | 'live' | 'demo'>('all');

  const searchRequestIdRef = useRef(0);
  const { suggestions, isLoading: autocompleteLoading, resetSession } =
    useAutocompleteSuggestions(searchQuery);

  const activeOrigin: LatLngPoint | null = useMemo(() => {
    if (farmerLocation) return { lat: farmerLocation.lat, lng: farmerLocation.lng };
    if (searchedLocation) return searchedLocation.point;
    if (draftLandLocation) return draftLandLocation;
    return null;
  }, [farmerLocation, searchedLocation, draftLandLocation]);

  // Pan map whenever panTarget updates AND map instance is ready
  useEffect(() => {
    if (map && panTarget) {
      map.panTo(panTarget.center);
      map.setZoom(panTarget.zoom);
    }
  }, [map, panTarget]);

  // Clean up watchPosition on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setDropdownOpen(suggestions.length > 0 && searchQuery.trim().length >= 2);
  }, [suggestions.length, searchQuery]);

  const searchNearbySoilLabs = useCallback(
    async (origin: LatLngPoint, areaLabel?: string) => {
      if (!placesLib) return;
      const reqId = ++searchRequestIdRef.current;
      setSearchingLabs(true);
      setPlacesNotice(null);

      try {
        const { Place } = placesLib;
        const req: google.maps.places.SearchByTextRequest = {
          textQuery: areaLabel
            ? `soil testing laboratory OR Krishi Vigyan Kendra agriculture near ${areaLabel}`
            : 'soil testing laboratory OR Krishi Vigyan Kendra agriculture',
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'nationalPhoneNumber',
            'googleMapsURI',
          ],
          locationBias: origin,
          maxResultCount: 10,
          region: 'in',
        };
        Object.assign(req, { internalUsageAttributionIds: [ATTRIBUTION_ID] });

        const { places } = await Place.searchByText(req);
        if (reqId !== searchRequestIdRef.current) return;

        const mapped: LivePlaceCentre[] = (places || [])
          .filter((p) => p.location != null)
          .map((p) => ({
            id: p.id || `LIVE-${Math.random().toString(36).slice(2, 8)}`,
            name: p.displayName || 'Agriculture / Soil Testing Facility',
            address: p.formattedAddress || 'India',
            phone: p.nationalPhoneNumber || '',
            googleMapsUri: p.googleMapsURI || '',
            lat: p.location!.lat(),
            lng: p.location!.lng(),
          }));

        setLivePlaces(mapped);
        if (mapped.length === 0) {
          setPlacesNotice(
            'No public soil labs found on Google Maps within this immediate area. Showing BHOO-MITRA demo centres sorted by distance.'
          );
        }
      } catch (err) {
        if (reqId !== searchRequestIdRef.current) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setPlacesNotice(
          'Live Google Places lookup unavailable right now. Showing BHOO-MITRA demo centres sorted by distance.'
        );
      } finally {
        if (reqId === searchRequestIdRef.current) {
          setSearchingLabs(false);
        }
      }
    },
    [placesLib]
  );

  // Trigger live nearby lab lookup once placesLib mounts if user already clicked Use My Location before Places loaded
  const initialLocationSearchedRef = useRef(false);
  useEffect(() => {
    if (placesLib && farmerLocation && !initialLocationSearchedRef.current) {
      initialLocationSearchedRef.current = true;
      void searchNearbySoilLabs({ lat: farmerLocation.lat, lng: farmerLocation.lng });
    }
  }, [placesLib, farmerLocation, searchNearbySoilLabs]);

  const applyLiveCoords = useCallback(
    (lat: number, lng: number, accuracy?: number, shouldPan = true) => {
      const pt: LiveLocationPoint = {
        lat,
        lng,
        accuracy,
        updatedAt: new Date().toLocaleTimeString(),
      };
      setFarmerLocation(pt);
      setLiveMarkerOpen(true);
      setGeoError(null);
      setGeoStatus(
        `Live location active: ${lat.toFixed(5)}, ${lng.toFixed(5)}${
          typeof accuracy === 'number' ? ` (±${Math.round(accuracy)} m)` : ''
        } · Updated ${pt.updatedAt}`
      );
      if (shouldPan) {
        setPanTarget({ center: { lat, lng }, zoom: 13 });
      }
      if (placesLib) {
        initialLocationSearchedRef.current = true;
        void searchNearbySoilLabs({ lat, lng });
      }
    },
    [placesLib, searchNearbySoilLabs]
  );

  const handleLocateMe = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('Browser geolocation is unavailable. Search your village/PIN or click on the map.');
      return;
    }

    setGeoStatus('Detecting live GPS / network location...');

    const onSuccess = (pos: GeolocationPosition) => {
      applyLiveCoords(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, true);
    };

    const handleFinalError = (err: GeolocationPositionError) => {
      setGeoStatus(null);
      if (err.code === 1) {
        setGeoError(
          'Location permission was blocked by browser or frame settings. Click "Pin My Location on Map" or search any village, taluk, district, or PIN code.'
        );
      } else if (err.code === 3) {
        setGeoError(
          'Location request timed out. You can retry, click "Pin My Location on Map", or search any location below.'
        );
      } else {
        setGeoError(
          'Device location unavailable right now. Click "Pin My Location on Map" or search any village, district, or PIN code.'
        );
      }
    };

    // High accuracy attempt first; fall back to standard network accuracy on timeout/unavailable
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === 2 || err.code === 3) {
          setGeoStatus('High-accuracy GPS timed out — trying network location...');
          navigator.geolocation.getCurrentPosition(onSuccess, handleFinalError, {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 60000,
          });
        } else {
          handleFinalError(err);
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  };

  const handleToggleLiveTracking = () => {
    if (liveTracking) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setLiveTracking(false);
      return;
    }

    if (!navigator.geolocation) {
      setGeoError('Live GPS tracking is not supported by your browser.');
      return;
    }

    setGeoError(null);
    setGeoStatus('Starting continuous live location tracking...');
    setLiveTracking(true);
    let firstPan = true;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        applyLiveCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          pos.coords.accuracy,
          firstPan
        );
        firstPan = false;
      },
      (err) => {
        setLiveTracking(false);
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
        setGeoStatus(null);
        setGeoError(
          err.code === 1
            ? 'Live tracking blocked by location permission. Use "Pin My Location on Map" or search your area.'
            : 'Live GPS signal lost. You can re-enable or pin your location manually.'
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );
  };

  const handleSuggestionSelect = async (s: google.maps.places.AutocompleteSuggestion) => {
    if (!placesLib || !s.placePrediction) return;
    const predText = s.placePrediction.text.text;
    setSearchQuery(predText);
    setDropdownOpen(false);
    setSearchingPlace(true);

    try {
      const place = s.placePrediction.toPlace();
      await place.fetchFields({ fields: ['location', 'displayName', 'formattedAddress'] });
      resetSession();
      if (place.location) {
        const pt = { lat: place.location.lat(), lng: place.location.lng() };
        const label = place.formattedAddress || place.displayName || predText;
        setSearchedLocation({ label, point: pt });
        setPanTarget({ center: pt, zoom: 12 });
        setSelectedDemoCentre(null);
        setSelectedLivePlace(null);
        await searchNearbySoilLabs(pt, label);
      }
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    } finally {
      setSearchingPlace(false);
    }
  };

  const handleSearchSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = searchQuery.trim();
    if (!raw) {
      setSearchedLocation(null);
      return;
    }

    setDropdownOpen(false);

    // 1. Direct lat,lng coordinates support
    const parsedCoords = parseLatLngInput(raw);
    if (parsedCoords) {
      setSearchedLocation({
        label: `Coordinates (${parsedCoords.lat.toFixed(4)}, ${parsedCoords.lng.toFixed(4)})`,
        point: parsedCoords,
      });
      setPanTarget({ center: parsedCoords, zoom: 12 });
      if (placesLib) {
        await searchNearbySoilLabs(parsedCoords);
      }
      return;
    }

    if (!placesLib) return;

    // 2. Universal text / village / taluk / district / state / PIN code search
    setSearchingPlace(true);
    try {
      const { Place } = placesLib;
      const isPinCode = /^\d{6}$/.test(raw);
      const req: google.maps.places.SearchByTextRequest = {
        textQuery: isPinCode ? `PIN code ${raw}, India` : `${raw}, India`,
        fields: ['id', 'displayName', 'formattedAddress', 'location'],
        maxResultCount: 1,
        region: 'in',
      };
      Object.assign(req, { internalUsageAttributionIds: [ATTRIBUTION_ID] });

      const { places } = await Place.searchByText(req);
      const top = places?.[0];
      if (top && top.location) {
        const pt = { lat: top.location.lat(), lng: top.location.lng() };
        const label = top.formattedAddress || top.displayName || raw;
        setSearchedLocation({ label, point: pt });
        setPanTarget({ center: pt, zoom: isPinCode ? 13 : 11 });
        setSelectedDemoCentre(null);
        setSelectedLivePlace(null);
        await searchNearbySoilLabs(pt, label);
      } else {
        setPlacesNotice(`Could not resolve "${raw}" on Google Maps. Try adding district or state.`);
      }
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setPlacesNotice('Location search temporarily unavailable. Showing BHOO-MITRA demo centres.');
    } finally {
      setSearchingPlace(false);
    }
  };

  const handleBookAtCentre = (id: string, name: string) => {
    setDraftCentreId(id);
    setDraftCentreName(name);
    navigate('book');
  };

  const rankedDemoCentres = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const withDist = centres.map((c) => ({
      centre: c,
      distanceKm: activeOrigin ? haversineKm(activeOrigin, { lat: c.lat, lng: c.lng }) : undefined,
      textMatch:
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.pincode.includes(q) ||
        c.address.toLowerCase().includes(q),
    }));

    if (activeOrigin) {
      return withDist.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    }
    const matching = withDist.filter((x) => x.textMatch);
    return matching.length > 0 ? matching : withDist;
  }, [centres, activeOrigin, searchQuery]);

  const rankedLivePlaces = useMemo(() => {
    return livePlaces
      .map((p) => ({
        place: p,
        distanceKm: activeOrigin ? haversineKm(activeOrigin, { lat: p.lat, lng: p.lng }) : undefined,
      }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  }, [livePlaces, activeOrigin]);

  const showLiveSection = directoryTab === 'all' || directoryTab === 'live';
  const showDemoSection = directoryTab === 'all' || directoryTab === 'demo';

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return <CentresFallbackWorkspace reason="Maps API failed authentication or failed to load." />;
  }

  return (
    <div className="space-y-6">
      {/* Controls & Universal Search Bar */}
      <div className="bg-white border border-[#E2E8DF] rounded-xl p-4 space-y-3">
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            <strong>Live Map + Demo Directory:</strong> Search any Indian village, taluk, district,
            PIN code, address, or coordinates (or use Live GPS) to locate real agriculture / soil
            labs on Google Maps alongside BHOO-MITRA demo centres.
          </span>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4E6156] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setDropdownOpen(true);
              }}
              placeholder="Village, taluk, district, PIN code (e.g. 560024), or lat, lng..."
              className="w-full ps-9 pe-20 py-2.5 text-sm bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg focus:outline-none focus:border-[#1B4D3E]"
            />
            <div className="absolute end-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchedLocation(null);
                    setDropdownOpen(false);
                    resetSession();
                  }}
                  aria-label="Clear search"
                  className="p-1 text-[#4E6156] hover:text-[#14221B] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                disabled={searchingPlace}
                className="px-2.5 py-1 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-xs font-semibold rounded cursor-pointer disabled:opacity-60"
              >
                {searchingPlace ? '...' : 'Find'}
              </button>
            </div>

            {dropdownOpen && (
              <ul className="absolute start-0 end-0 top-full mt-1 z-30 bg-white border border-[#D4DFCF] rounded-lg shadow-xl divide-y divide-[#EDF2EA] max-h-60 overflow-y-auto">
                {autocompleteLoading && (
                  <li className="px-3 py-2 text-xs text-[#4E6156]">Searching places...</li>
                )}
                {suggestions.map((s) => {
                  const pred = s.placePrediction;
                  if (!pred) return null;
                  return (
                    <li key={pred.placeId || pred.text.text}>
                      <button
                        type="button"
                        onClick={() => void handleSuggestionSelect(s)}
                        className="w-full text-start px-3 py-2.5 text-xs text-[#14221B] hover:bg-[#F3F6F1] flex items-center gap-2 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#1B4D3E] shrink-0" />
                        <span>{pred.text.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleLocateMe}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border border-[#1B4D3E] text-[#1B4D3E] rounded-lg hover:bg-[#F3F6F1] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{t.useMyLocation}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleLiveTracking}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                liveTracking
                  ? 'bg-sky-700 text-white'
                  : 'border border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
              }`}
            >
              <Radio className={`w-4 h-4 ${liveTracking ? 'animate-pulse' : ''}`} />
              <span>{liveTracking ? 'Live GPS: ON' : 'Live GPS Tracking'}</span>
            </button>

            <button
              type="button"
              onClick={() => setClickMode((m) => (m === 'origin' ? 'none' : 'origin'))}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                clickMode === 'origin'
                  ? 'bg-sky-700 text-white'
                  : 'border border-[#CBD8C9] bg-white text-[#14221B] hover:bg-[#F3F6F1]'
              }`}
            >
              <Crosshair className="w-4 h-4" />
              <span>{clickMode === 'origin' ? 'Click Map to Set Location...' : 'Pin My Location'}</span>
            </button>

            <button
              type="button"
              onClick={() => setClickMode((m) => (m === 'farm' ? 'none' : 'farm'))}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                clickMode === 'farm'
                  ? 'bg-[#8B5E3C] text-white'
                  : 'bg-[#F5EFE6] text-[#5C3D26] border border-[#DFCBB5] hover:bg-[#EDE0D0]'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>{clickMode === 'farm' ? 'Click Map for Farm Pin...' : t.pickLandLocation}</span>
            </button>
          </div>
        </form>

        {/* Live Status & Active Coordinates Readouts */}
        {(geoStatus || geoError || searchedLocation || draftLandLocation || placesNotice) && (
          <div className="space-y-1.5 pt-1 text-xs">
            {geoStatus && (
              <div className="flex items-center gap-1.5 text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-sky-700" />
                <span>{geoStatus}</span>
              </div>
            )}
            {geoError && (
              <div className="flex items-center justify-between gap-2 text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                <span>{geoError}</span>
                <button
                  type="button"
                  onClick={() => setClickMode('origin')}
                  className="font-semibold underline shrink-0 cursor-pointer"
                >
                  Set on Map
                </button>
              </div>
            )}
            {searchedLocation && (
              <div className="flex items-center justify-between gap-2 text-[#1B4D3E] bg-[#F3F8F4] border border-[#CBE0D1] rounded-lg px-3 py-1.5">
                <span>
                  Searched Area: <strong>{searchedLocation.label}</strong> (
                  {searchedLocation.point.lat.toFixed(4)}, {searchedLocation.point.lng.toFixed(4)})
                </span>
                <button
                  type="button"
                  onClick={() => setSearchedLocation(null)}
                  className="underline font-semibold shrink-0 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}
            {draftLandLocation && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[#5C3D26] bg-[#F5EFE6] border border-[#DFCBB5] rounded-lg px-3 py-1.5 tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Farm Coordinates Saved: {draftLandLocation.lat.toFixed(5)},{' '}
                  {draftLandLocation.lng.toFixed(5)}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('book')}
                  className="underline font-semibold cursor-pointer"
                >
                  Use in Booking →
                </button>
              </div>
            )}
            {placesNotice && (
              <div className="text-[#4E6156] bg-[#FAFBF9] border border-[#E2E8DF] rounded-lg px-3 py-1.5">
                {placesNotice}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map + Directory Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-2">
          <div className="h-[480px] w-full rounded-xl overflow-hidden border border-[#D4DFCF] relative">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={INDIA_DEFAULT_CENTER}
              defaultZoom={5}
              gestureHandling="greedy"
              internalUsageAttributionIds={[ATTRIBUTION_ID]}
              onClick={(ev) => {
                if (!ev.detail.latLng) return;
                const pt = { lat: ev.detail.latLng.lat, lng: ev.detail.latLng.lng };
                if (clickMode === 'origin') {
                  setClickMode('none');
                  applyLiveCoords(pt.lat, pt.lng, undefined, true);
                } else if (clickMode === 'farm') {
                  setClickMode('none');
                  setDraftLandLocation(pt);
                }
              }}
              style={{ width: '100%', height: '100%' }}
            >
              {/* Demo Soil Centres (#1B4D3E) */}
              {rankedDemoCentres.map(({ centre, distanceKm }) => (
                <DemoCentreMarker
                  key={centre.id}
                  centre={centre}
                  isSelected={selectedDemoCentre?.id === centre.id}
                  onSelect={(c) => {
                    setSelectedLivePlace(null);
                    setSelectedDemoCentre(c);
                  }}
                  onBookCentre={handleBookAtCentre}
                  getDirectionsLabel={t.getDirections}
                  selectForBookingLabel={t.selectForBooking}
                  demoBadgeLabel={t.demoCentreBadge}
                  distanceKm={distanceKm}
                />
              ))}

              {/* Google Maps Live Nearby Places (#0F766E) */}
              {rankedLivePlaces.map(({ place, distanceKm }) => (
                <LivePlaceMarker
                  key={place.id}
                  place={place}
                  isSelected={selectedLivePlace?.id === place.id}
                  onSelect={(p) => {
                    setSelectedDemoCentre(null);
                    setSelectedLivePlace(p);
                  }}
                  onBookCentre={handleBookAtCentre}
                  getDirectionsLabel={t.getDirections}
                  selectForBookingLabel={t.selectForBooking}
                  distanceKm={distanceKm}
                />
              ))}

              {/* Searched Location Marker */}
              {searchedLocation && (
                <AdvancedMarker
                  position={searchedLocation.point}
                  title={`Searched: ${searchedLocation.label}`}
                >
                  <Pin background="#D97706" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
                </AdvancedMarker>
              )}

              {/* Live GPS / Pinned User Location */}
              {farmerLocation && (
                <LiveUserLocationMarker
                  location={farmerLocation}
                  isOpen={liveMarkerOpen}
                  onToggle={() => setLiveMarkerOpen((v) => !v)}
                  onSaveAsFarm={(pt) => setDraftLandLocation(pt)}
                  onSearchAround={(pt) => void searchNearbySoilLabs(pt)}
                />
              )}

              {/* Saved Farm Land Pin */}
              {draftLandLocation && (
                <AdvancedMarker position={draftLandLocation} title="Selected Farm Land Location">
                  <Pin background="#8B5E3C" borderColor="#FFFFFF" glyphColor="#FDE68A" />
                </AdvancedMarker>
              )}
            </GoogleMap>
          </div>

          {/* Map Pin Legend */}
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#4E6156] px-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
              Live / My Location
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] inline-block" />
              Google Maps Live Labs ({livePlaces.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1B4D3E] inline-block" />
              Demo Centres ({centres.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8B5E3C] inline-block" />
              Farm Plot Pin
            </span>
          </div>
        </div>

        {/* Directory Panel */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8DF] rounded-xl p-2.5">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: `All (${livePlaces.length + rankedDemoCentres.length})` },
                  { id: 'live', label: `Live Labs (${livePlaces.length})` },
                  { id: 'demo', label: `Demo (${rankedDemoCentres.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDirectoryTab(tab.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    directoryTab === tab.id
                      ? 'bg-[#1B4D3E] text-white'
                      : 'text-[#4E6156] hover:bg-[#F3F6F1]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {searchingLabs && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#1B4D3E]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Searching labs...
              </span>
            )}
          </div>

          <div className="space-y-3 max-h-[435px] overflow-y-auto pe-1">
            {/* Google Maps Live Results */}
            {showLiveSection &&
              rankedLivePlaces.map(({ place, distanceKm }) => {
                const active = selectedLivePlace?.id === place.id;
                return (
                  <div
                    key={place.id}
                    className={`bg-white border rounded-xl p-4 transition-colors ${
                      active
                        ? 'border-[#0F766E] bg-teal-50/40'
                        : 'border-[#E2E8DF] hover:border-[#0F766E]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#0F766E]">
                            Google Maps Live Result
                          </span>
                          {typeof distanceKm === 'number' && (
                            <span className="text-[11px] font-semibold text-[#1B4D3E] tabular-nums">
                              · {formatDistance(distanceKm)}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-[#14221B] mt-0.5">{place.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDemoCentre(null);
                          setSelectedLivePlace(place);
                          setPanTarget({ center: { lat: place.lat, lng: place.lng }, zoom: 14 });
                        }}
                        className="text-xs font-semibold text-[#0F766E] hover:underline shrink-0 cursor-pointer"
                      >
                        Focus Map
                      </button>
                    </div>

                    <p className="text-xs text-[#4E6156] mt-1.5">{place.address}</p>
                    {place.phone && (
                      <p className="text-xs text-[#4E6156] mt-1 tabular-nums">{place.phone}</p>
                    )}

                    <div className="mt-3 pt-3 border-t border-[#EDF2EA] flex flex-wrap gap-2">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD8C9] text-[#14221B] rounded-lg hover:bg-[#F3F6F1]"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#0F766E]" />
                        <span>{t.getDirections}</span>
                      </a>
                      {place.googleMapsUri && (
                        <a
                          href={place.googleMapsUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#4E6156] border border-[#E2E8DF] rounded-lg hover:bg-[#FAFBF9]"
                        >
                          <span>Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleBookAtCentre(place.id, place.name)}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143D30] cursor-pointer"
                      >
                        {t.selectForBooking}
                      </button>
                    </div>
                  </div>
                );
              })}

            {/* Demo Centres */}
            {showDemoSection &&
              rankedDemoCentres.map(({ centre, distanceKm }) => {
                const active = selectedDemoCentre?.id === centre.id;
                return (
                  <div
                    key={centre.id}
                    className={`bg-white border rounded-xl p-4 transition-colors ${
                      active
                        ? 'border-[#1B4D3E] bg-[#F7FAF7]'
                        : 'border-[#E2E8DF] hover:border-[#B6C7B2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#8B5E3C]">
                            {t.demoCentreBadge} · {centre.state}
                          </span>
                          {typeof distanceKm === 'number' && (
                            <span className="text-[11px] font-semibold text-[#1B4D3E] tabular-nums">
                              · {formatDistance(distanceKm)}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-[#14221B] mt-0.5">{centre.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLivePlace(null);
                          setSelectedDemoCentre(centre);
                          setPanTarget({
                            center: { lat: centre.lat, lng: centre.lng },
                            zoom: 13,
                          });
                        }}
                        className="text-xs font-semibold text-[#1B4D3E] hover:underline shrink-0 cursor-pointer"
                      >
                        Focus Map
                      </button>
                    </div>

                    <p className="text-xs text-[#4E6156] mt-1.5">
                      {centre.address}, {centre.district} — {centre.pincode}
                    </p>
                    <p className="text-xs text-[#4E6156] mt-1 tabular-nums">
                      {centre.phone} · {centre.hours}
                    </p>

                    <div className="mt-3 pt-3 border-t border-[#EDF2EA] flex flex-wrap gap-2">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${centre.lat},${centre.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD8C9] text-[#14221B] rounded-lg hover:bg-[#F3F6F1]"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#1B4D3E]" />
                        <span>{t.getDirections}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleBookAtCentre(centre.id, centre.name)}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143D30] cursor-pointer"
                      >
                        {t.selectForBooking}
                      </button>
                    </div>
                  </div>
                );
              })}

            {directoryTab === 'live' && rankedLivePlaces.length === 0 && (
              <div className="bg-white border border-[#E2E8DF] rounded-xl p-6 text-center text-xs text-[#4E6156]">
                Click <strong>Use My Location</strong> or search any village, district, or PIN code
                to load live nearby soil testing centres from Google Maps.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CentresFallbackWorkspace: React.FC<{ reason?: string }> = ({ reason }) => {
  const { centres, t, setDraftCentreId, setDraftCentreName, navigate } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [userCoords, setUserCoords] = useState<LatLngPoint | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation unsupported by browser.');
      return;
    }
    setGeoMessage('Detecting coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(pt);
        setGeoMessage(`Live coordinates: ${pt.lat.toFixed(4)}, ${pt.lng.toFixed(4)}`);
      },
      () => {
        setGeoMessage('Location permission unavailable. Browse or search centres below.');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const list = useMemo(() => {
    const parsed = parseLatLngInput(searchQuery);
    const origin = parsed || userCoords;
    const q = searchQuery.trim().toLowerCase();
    const mapped = centres.map((c) => ({
      centre: c,
      distanceKm: origin ? haversineKm(origin, { lat: c.lat, lng: c.lng }) : undefined,
      matches:
        !q ||
        Boolean(parsed) ||
        c.name.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.pincode.includes(q) ||
        c.address.toLowerCase().includes(q),
    }));
    const filtered = mapped.filter((m) => m.matches);
    const base = filtered.length > 0 ? filtered : mapped;
    return origin ? base.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0)) : base;
  }, [centres, searchQuery, userCoords]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E8DF] rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4E6156] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchLocationPlaceholder}
              className="w-full ps-9 pe-3 py-2.5 text-sm bg-[#FAFBF9] border border-[#D4DFCF] rounded-lg"
            />
          </div>
          <button
            type="button"
            onClick={handleLocate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-[#1B4D3E] text-[#1B4D3E] rounded-lg hover:bg-[#F3F6F1] cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>{t.useMyLocation}</span>
          </button>
        </div>
        {geoMessage && <p className="text-xs text-[#1B4D3E]">{geoMessage}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 h-[360px] flex flex-col items-center justify-center bg-[#F3F6F1] border border-[#D4DFCF] rounded-xl p-6 text-center space-y-3">
          <MapPin className="w-10 h-10 text-[#1B4D3E]" />
          <h3 className="text-base font-bold text-[#14221B]">Interactive Map Fallback Directory</h3>
          <p className="text-xs text-[#4E6156] max-w-md leading-relaxed">
            {reason ||
              'Google Maps interactive map is currently unavailable. You can still use GPS distance sorting, open Google Maps Directions links, and select any centre for booking.'}
          </p>
        </div>
        <div className="lg:col-span-6 space-y-3 max-h-[360px] overflow-y-auto pe-1">
          {list.map(({ centre, distanceKm }) => (
            <div key={centre.id} className="bg-white border border-[#E2E8DF] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#8B5E3C]">
                  {t.demoCentreBadge} · {centre.state}
                </span>
                {typeof distanceKm === 'number' && (
                  <span className="text-[11px] font-semibold text-[#1B4D3E] tabular-nums">
                    {formatDistance(distanceKm)}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-[#14221B]">{centre.name}</h3>
              <p className="text-xs text-[#4E6156]">
                {centre.address}, {centre.district} — {centre.pincode}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${centre.lat},${centre.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD8C9] text-[#14221B] rounded-lg"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#1B4D3E]" />
                  <span>{t.getDirections}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setDraftCentreId(centre.id);
                    setDraftCentreName(centre.name);
                    navigate('book');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#1B4D3E] text-white rounded-lg cursor-pointer"
                >
                  {t.selectForBooking}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const NearbyCentresMap: React.FC<{ quotaExceeded?: boolean }> = ({ quotaExceeded }) => {
  const { language } = useApp();
  const mapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const mapsLang =
    language === 'en' ||
    language === 'hi' ||
    language === 'ta' ||
    language === 'te' ||
    language === 'kn' ||
    language === 'ml' ||
    language === 'bn' ||
    language === 'gu' ||
    language === 'mr' ||
    language === 'pa' ||
    language === 'ur'
      ? language
      : 'en';

  if (!mapsApiKey || quotaExceeded) {
    return (
      <CentresFallbackWorkspace
        reason={
          quotaExceeded
            ? 'Google Maps Platform daily quota was reached. Use GPS distance sorting and external Google Maps Directions links below.'
            : undefined
        }
      />
    );
  }

  return (
    <APIProvider
      apiKey={mapsApiKey}
      libraries={['places', 'marker', 'core']}
      language={mapsLang}
      region="IN"
    >
      <CentresInteractiveWorkspace />
    </APIProvider>
  );
};
