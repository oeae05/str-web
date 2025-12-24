import * as L from 'leaflet';

declare module 'leaflet' {
  type FeatureProperties = Record<string, never>;

  type StyleFunction = (properties: FeatureProperties) => L.PathOptions;

  type VectorTileLayerStyles = Record<string, L.PathOptions | StyleFunction>;

  interface VectorGridOptions extends L.GridLayerOptions {
    vectorTileLayerStyles?: VectorTileLayerStyles;
    interactive?: boolean;
    getFeatureId?: (feature: { properties: FeatureProperties }) => string | number;
  }

  interface VectorGrid extends L.GridLayer {
    setStyle(style: VectorTileLayerStyles): this;
  }

  namespace vectorGrid {
    function protobuf(url: string, options?: VectorGridOptions): VectorGrid;
  }
}
