// typescript
export interface APIResponse<T> {
  success: boolean
  status: number
  data: T | null
  error?: unknown
}

export interface IQrCode {
  qr: string
}

export interface IEquipment {
  id: number
  name: string
  description: string
  length: number
  width: number
  height: number
  image: string
}

export interface IEquipmentPlacement {
  id: number
}

export interface IPointOfInterest {
  id: number
  latitude: number
  longitude: number
  comment: string
  images: string[]
  createdAt: string
  updatedAt: string
  equipementPlacements?: IEquipmentPlacement[]
}
