import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export const CAMPUS_LATITUDE = 10.2958;
export const CAMPUS_LONGITUDE = 123.8804;

const campusStyle = { color: '#7a5a06', fillColor: '#d4a017', fillOpacity: 1, weight: 3 };
const placeStyle = { color: '#ffffff', fillColor: '#7a1f2b', fillOpacity: 1, weight: 3 };

function ClickCatcher({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function findBounds(points) {
  const bounds = [[CAMPUS_LATITUDE, CAMPUS_LONGITUDE]];
  for (const point of points) {
    bounds.push([point.latitude, point.longitude]);
  }
  return bounds;
}

export default function PropertyMap({ points, onPick, height }) {
  let mapHeight = 300;
  if (height) {
    mapHeight = height;
  }

  return (
    <div style={{ height: mapHeight, borderRadius: 12, overflow: 'hidden', border: '1px solid #eadfd3' }}>
      {points.length === 0 && (
        <MapContainer center={[CAMPUS_LATITUDE, CAMPUS_LONGITUDE]} zoom={15} style={{ height: '100%', width: '100%' }}>
          {renderLayers(points, onPick)}
        </MapContainer>
      )}
      {points.length > 0 && (
        <MapContainer bounds={findBounds(points)} boundsOptions={{ padding: [40, 40], maxZoom: 16 }} style={{ height: '100%', width: '100%' }}>
          {renderLayers(points, onPick)}
        </MapContainer>
      )}
    </div>
  );
}

function renderLayers(points, onPick) {
  return (
    <>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <CircleMarker center={[CAMPUS_LATITUDE, CAMPUS_LONGITUDE]} radius={9} pathOptions={campusStyle}>
        <Tooltip permanent direction="top" offset={[0, -8]}>CIT-U</Tooltip>
      </CircleMarker>
      {points.map(point => (
        <CircleMarker key={point.id} center={[point.latitude, point.longitude]} radius={9} pathOptions={placeStyle}>
          <Tooltip direction="top" offset={[0, -8]}>{point.label}</Tooltip>
        </CircleMarker>
      ))}
      {onPick && <ClickCatcher onPick={onPick} />}
    </>
  );
}
