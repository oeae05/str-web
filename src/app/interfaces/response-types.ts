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

export interface IPointOfInterest {
  id: number
  latitude: number
  longitude: number
  comment: string
  images: string[]
  createdAt: string
  updatedAt: string
  equipmentPlacements?: IEquipmentPlacement[]
}

export interface IEquipmentPlacement {
  id: number
  quantity: number
  equipmentId: number
  interestPointId: number
  latitude: number
  longitude: number
  createdAt: string
  updatedAt: string
}

export interface IUser {
  id: number
  username: string
  email: string
  role: 'admin' | 'user'
  createdAt: string
  updatedAt: string
}

export interface IAuthResponse {
  access_token: string
}
