import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

type MapPoint = {
  id: number | string;
  lat: number;
  lng: number;
  label: string;
  color?: string;
  description?: string;
};

type RequestMapProps = {
  center: { lat: number; lng: number };
  points: MapPoint[];
  radiusMeters?: number;
  selectedPointId?: number | string | null;
  onPointPress?: (id: number | string) => void;
  onMapPress?: (lat: number, lng: number) => void;
  height?: number;
};

function toRegion(center: { lat: number; lng: number }, radiusMeters: number) {
  const safeLat = Number.isFinite(center.lat) ? center.lat : 0;
  const safeLng = Number.isFinite(center.lng) ? center.lng : 0;
  const latDelta = Math.max(0.04, radiusMeters / 50000);
  const lngDelta = Math.max(0.04, radiusMeters / 50000);
  return {
    latitude: safeLat,
    longitude: safeLng,
    latitudeDelta: latDelta,
    longitudeDelta: lngDelta,
  };
}

export function RequestMap({
  center,
  points,
  radiusMeters = 10000,
  selectedPointId = null,
  onPointPress,
  onMapPress,
  height = 260,
}: RequestMapProps) {
  const region = useMemo(() => toRegion(center, radiusMeters), [center, radiusMeters]);
  const safePoints = useMemo(
    () =>
      points.filter(
        (point) => Number.isFinite(point.lat) && Number.isFinite(point.lng) && point.lat !== 0 && point.lng !== 0
      ),
    [points]
  );

  const html = useMemo(() => {
    const payload = {
      region,
      radiusMeters,
      selectedPointId,
      points: safePoints,
    };

    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <style>
      html, body, #map { height: 100%; margin: 0; padding: 0; }
      body { background: #f3f4f6; }
      .dot {
        width: 14px;
        height: 14px;
        border-radius: 999px;
        border: 2px solid #ffffff;
        box-shadow: 0 0 0 1px rgba(0,0,0,0.25);
      }
      .dot.selected {
        width: 18px;
        height: 18px;
        box-shadow: 0 0 0 2px rgba(200,16,46,0.3);
      }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script>
      const data = ${JSON.stringify(payload)};
      const map = L.map('map', {
        zoomControl: true,
        attributionControl: true,
      });

      const southWest = [data.region.latitude - data.region.latitudeDelta, data.region.longitude - data.region.longitudeDelta];
      const northEast = [data.region.latitude + data.region.latitudeDelta, data.region.longitude + data.region.longitudeDelta];
      map.fitBounds([southWest, northEast]);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      L.circle([data.region.latitude, data.region.longitude], {
        radius: data.radiusMeters,
        color: 'rgba(232,59,85,0.45)',
        fillColor: 'rgba(232,59,85,0.12)',
        fillOpacity: 1,
        weight: 1,
      }).addTo(map);

      data.points.forEach((point) => {
        const isSelected = String(data.selectedPointId) === String(point.id);
        const marker = L.marker([point.lat, point.lng], {
          icon: L.divIcon({
            className: 'custom-dot',
            html: '<div class="dot ' + (isSelected ? 'selected' : '') + '" style="background:' + (point.color || '#e83b55') + '"></div>',
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          })
        }).addTo(map);

        if (point.label || point.description) {
          marker.bindPopup('<strong>' + (point.label || '') + '</strong><br/>' + (point.description || ''));
        }

        marker.on('click', () => {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'marker-press', id: point.id }));
        });
      });

      map.on('click', (event) => {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'map-press',
          lat: event.latlng.lat,
          lng: event.latlng.lng
        }));
      });
    </script>
  </body>
</html>`;
  }, [region, radiusMeters, selectedPointId, safePoints]);

  return (
    <View style={[styles.wrapper, { height }]}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        style={StyleSheet.absoluteFill}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        onMessage={(event) => {
          try {
            const payload = JSON.parse(event.nativeEvent.data);
            if (payload?.type === "marker-press") {
              onPointPress?.(payload.id);
              return;
            }
            if (payload?.type === "map-press") {
              if (typeof payload.lat === "number" && typeof payload.lng === "number") {
                onMapPress?.(payload.lat, payload.lng);
              }
            }
          } catch {
            // Ignore malformed message payloads.
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f3f4f6",
  },
});
