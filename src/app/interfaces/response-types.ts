export interface ApiRequestOptions {
  params?: Record<string, unknown>
  body?: unknown
  headers?: Record<string, string>
}

export interface ApiResponse<T> {
  success: boolean
  status: number
  data: T | null
  error?: IError
}

export interface IError {
  message: string
  statusCode: number
  error?: string
}

export interface IMe {
  success: boolean
  data: boolean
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
  createdAt: string
  updatedAt: string
}

export interface IPointOfInterest {
  id: number
  address: string
  coordinates: ICoordinates
  comment: string
  images: string[]
  createdAt: string
  updatedAt: string
  equipmentPlacements?: IEquipmentPlacement[]
}

export interface ICoordinates {
  latitude: number
  longitude: number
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
export interface IGeometry {
  coordinates: number[][]
}

export interface IDemonstration {
  id: number
  startDate: string
  endDate: string
  title: string
  description: string
  eventRoute: string[]
  geometry: IGeometry
  createdAt: string
  updatedAt: string
  eventEquipments: IEventEquipment[]
  eventIps: IEventIp[]
  teams: ITeam[]
}

export interface IEventEquipment {
  id: number
  eventId: number
  equipmentId: number
  createdAt: string
  updatedAt: string
  equipment: IEquipment
}

export interface IEventIp {
  id: number
  eventId: number
  interestPointId: number
  createdAt: string
  updatedAt: string
  interestPoint: IPointOfInterest
}

export interface ITeam {
  id: number
  name: string
  eventId: number
  createdAt: string
  updatedAt: string
  members: IMember[]
}

export interface IMember {
  id: number
  memberId: number
  teamId: number
  member: {
    id: number
    firstName: string
    lastName: string
    createdAt: string
    updatedAt: string
  }
}
