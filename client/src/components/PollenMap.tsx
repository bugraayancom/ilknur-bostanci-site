/// <reference types="@types/google.maps" />

import { useEffect, useRef, useState } from "react";
import { usePersistFn } from "@/hooks/usePersistFn";
import { cn } from "@/lib/utils";
import type { PollenLayerId } from "@/data/pollen";

declare global {
  interface Window {
    google?: typeof google;
  }
}

const API_KEY = import.meta.env.VITE_FRONTEND_FORGE_API_KEY;
const FORGE_BASE_URL =
  import.meta.env.VITE_FRONTEND_FORGE_API_URL ||
  "https://forge.butterfly-effect.dev";
const MAPS_PROXY_URL = `${FORGE_BASE_URL}/v1/maps/proxy`;

let scriptPromise: Promise<void> | null = null;

function loadMapScript(): Promise<void> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise(resolve => {
    if (window.google?.maps) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = `${MAPS_PROXY_URL}/maps/api/js?key=${API_KEY}&v=weekly&libraries=marker,geometry`;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      console.error("Google Maps script yüklenemedi");
      resolve();
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export type DistrictPin = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  upi?: number;
  color?: string;
};

interface PollenMapProps {
  className?: string;
  initialCenter?: google.maps.LatLngLiteral;
  initialZoom?: number;
  layer: PollenLayerId;
  districts: DistrictPin[];
  selectedDistrictId?: string | null;
  userLocation?: google.maps.LatLngLiteral | null;
  heatmapVisible?: boolean;
  heatmapOpacity?: number;
  onDistrictClick?: (districtId: string) => void;
  onMapReady?: (map: google.maps.Map) => void;
}

export function PollenMap({
  className,
  initialCenter = { lat: 39.9334, lng: 32.8597 },
  initialZoom = 10,
  layer,
  districts,
  selectedDistrictId,
  userLocation,
  heatmapVisible = true,
  heatmapOpacity = 0.35,
  onDistrictClick,
  onMapReady,
}: PollenMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const overlayRef = useRef<google.maps.ImageMapType | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);

  const onClickPersist = usePersistFn((id: string) => {
    onDistrictClick?.(id);
  });

  const init = usePersistFn(async () => {
    await loadMapScript();
    if (!mapContainer.current || !window.google) {
      console.warn("[PollenMap] init aborted", {
        container: !!mapContainer.current,
        google: !!window.google,
      });
      return;
    }
    if (mapContainer.current.childElementCount > 0) {
      // Already initialized (HMR safety)
      return;
    }
    const newMap = new window.google.maps.Map(mapContainer.current, {
      zoom: initialZoom,
      center: initialCenter,
      mapTypeControl: false,
      fullscreenControl: true,
      zoomControl: true,
      streetViewControl: false,
      gestureHandling: "greedy",
      backgroundColor: "#f6f6f3",
      styles: [
        // Sade & açık harita stili: tüm kara yüzeyleri nötr fildişi, sular soluk gri-mavi
        { elementType: "geometry", stylers: [{ color: "#f6f6f3" }] },
        { elementType: "labels.text.fill", stylers: [{ color: "#5b6660" }] },
        { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
        { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
        { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] },
        { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#f6f6f3" }] },
        { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: "#f0f1ec" }] },
        { featureType: "poi", elementType: "geometry", stylers: [{ color: "#ececea" }] },
        { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#e8ebe1" }] },
        { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
        { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#fefcf3" }] },
        { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#e6dfb6" }] },
        { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#cfd6cf" }] },
        { featureType: "water", elementType: "geometry", stylers: [{ color: "#dbe6ea" }] },
        { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#7a8a8e" }] },
      ],
    });
    setMap(newMap);
    onMapReady?.(newMap);
  });

  useEffect(() => {
    init();
  }, [init]);

  // Heatmap layer (re-create on layer change)
  useEffect(() => {
    if (!map || !window.google) return;
    if (overlayRef.current) {
      const idx = map.overlayMapTypes.getArray().indexOf(overlayRef.current);
      if (idx >= 0) map.overlayMapTypes.removeAt(idx);
      overlayRef.current = null;
    }
    if (!heatmapVisible) return;
    overlayRef.current = new window.google.maps.ImageMapType({
      name: layer,
      tileSize: new window.google.maps.Size(256, 256),
      opacity: Math.max(0, Math.min(1, heatmapOpacity)),
      maxZoom: 16,
      minZoom: 0,
      getTileUrl: (coord, zoom) => {
        return `/api/pollen-tiles/${layer}/${zoom}/${coord.x}/${coord.y}`;
      },
    });
    map.overlayMapTypes.push(overlayRef.current);
    return () => {
      if (overlayRef.current && map) {
        const idx = map.overlayMapTypes
          .getArray()
          .indexOf(overlayRef.current);
        if (idx >= 0) map.overlayMapTypes.removeAt(idx);
        overlayRef.current = null;
      }
    };
  }, [layer, map, heatmapVisible, heatmapOpacity]);

  // District markers
  useEffect(() => {
    if (!map || !window.google) return;
    // Clear previous
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];
    districts.forEach(d => {
      const isSelected = selectedDistrictId === d.id;
      const color = d.color || "#0f3a3a";
      const marker = new window.google.maps.Marker({
        map,
        position: { lat: d.lat, lng: d.lng },
        title: d.name,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: color,
          fillOpacity: 0.95,
          strokeColor: "#ffffff",
          strokeWeight: isSelected ? 3 : 2,
          scale: isSelected ? 14 : 11,
        },
        label: d.upi !== undefined
          ? {
              text: String(d.upi),
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: "700",
            }
          : undefined,
        zIndex: isSelected ? 1000 : 100,
      });
      marker.addListener("click", () => onClickPersist(d.id));
      markersRef.current.push(marker);
    });
    return () => {
      markersRef.current.forEach(m => m.setMap(null));
      markersRef.current = [];
    };
  }, [districts, selectedDistrictId, onClickPersist, map]);

  // User location marker
  useEffect(() => {
    if (!map || !window.google) return;
    if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
      userMarkerRef.current = null;
    }
    if (userLocation) {
      userMarkerRef.current = new window.google.maps.Marker({
        map,
        position: userLocation,
        title: "Konumunuz",
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: "#1d4ed8",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 3,
          scale: 8,
        },
        zIndex: 2000,
      });
      map.panTo(userLocation);
      if ((map.getZoom() ?? 10) < 11) map.setZoom(12);
    }
    return () => {
      if (userMarkerRef.current) {
        userMarkerRef.current.setMap(null);
        userMarkerRef.current = null;
      }
    };
  }, [userLocation, map]);

  return (
    <div
      ref={mapContainer}
      data-pollen-map="true"
      onMouseDown={(e) => {
        // Engelle: harita üzerinde çift tıklama veya sürükleme sırasında metin/öge seçimi oluşmasın
        if (e.detail > 1) e.preventDefault();
      }}
      className={cn(
        "w-full h-[520px] rounded-xl overflow-hidden select-none",
        className,
      )}
      style={{
        WebkitUserSelect: "none",
        MozUserSelect: "none",
        msUserSelect: "none",
        userSelect: "none",
        WebkitTapHighlightColor: "transparent",
        backgroundColor: "#f4f5f3",
      }}
    />
  );
}
