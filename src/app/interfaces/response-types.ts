export interface APIResponse<T> {
  success: boolean;
  status: number;
  data: T | null;
  error?: any;
}

export interface IQrCode {
  qr: string;
}

export interface IEquipment {
  id: number;
  name: string;
  type: string;
  status: string;
}

export interface IEquipmentPlacement {
  id: number;
}

export interface IPointOfInterest {
  id: number;
  coordinates: string[];
  comment: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
  equipementPlacements: IEquipmentPlacement[];
}
