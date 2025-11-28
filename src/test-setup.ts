// Test setup: ensure Leaflet and the VectorGrid plugin are loaded for Karma tests
import 'leaflet';
// Use the bundled UMD build so it attaches to the global Leaflet `L`
import 'leaflet.vectorgrid/dist/Leaflet.VectorGrid.bundled.js';

// Optional: provide a light mock if plugin still doesn't attach
// (uncomment to force a minimal mock)
// import * as L from 'leaflet';
// (L as any).vectorGrid = (L as any).vectorGrid || { protobuf: () => ({ addTo: () => {}, on: () => {}, setStyle: () => {} }) };
