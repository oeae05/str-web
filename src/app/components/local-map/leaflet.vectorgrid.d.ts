import * as L from 'leaflet';

declare module 'leaflet' {
  interface VectorGridOptions extends L.GridLayerOptions {
    vectorTileLayerStyles?: Record<string, L.PathOptions>;
    interactive?: boolean;
    getFeatureId?: (feature: { properties: Record<string, unknown> }) => string | number;
  }

  namespace vectorGrid {
    function protobuf(url: string, options?: VectorGridOptions): L.Layer;
  }
}
