import * as L from 'leaflet';

declare module 'leaflet' {

  namespace vectorGrid {
    function protobuf(
      url: string,
      options?: VectorGridOptions
    ): L.GridLayer;
  }

  interface VectorGridOptions extends L.GridLayerOptions {
    vectorTileLayerStyles?: Record<string, L.PathOptions | ((properties: unknown, zoom: number) => L.PathOptions)>;
    rendererFactory?: () => L.Renderer;
    maxNativeZoom?: number;
    interactive?: boolean;
    getFeatureId?: (feature: any) => string | number;
  }
}
