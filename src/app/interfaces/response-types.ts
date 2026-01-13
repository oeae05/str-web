export interface ApiRequestOptions {
  params?: Record<string, unknown>;
  body?: unknown;
  headers?: Record<string, string>;
}

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  data: T | null;
  error?: IError;
}

export interface IError {
  message: string;
  statusCode: number;
  error?: string;
}

export interface IMe {
  success: boolean;
  data: boolean;
}

export interface IQrCode {
  qr: string;
}

export interface IEquipment {
  id: number;
  type: 'barrier' | 'block' | 'obstacle' | 'vehicle';
  name: string;
  description: string;
  length: number;
  width: number;
  height: number;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface IPointOfInterest {
  id: number;
  eventId: number;
  coordinates: ICoordinates;
  address?: string;
  comment: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ICoordinates {
  latitude: number;
  longitude: number;
}

export interface IEquipmentPlacement {
  id: number;
  equipmentId: number;
  interestPointId: number | null;
  eventId: number;
  quantity: number;
  coordinates: ICoordinates[];
  dropOffDate: string;
  removalDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITeamAction {
  id: number;
  teamId: number;
  eventId: number;
  equipmentPlacementId: number;
  action: 'DROPOFF' | 'REMOVE';
}

export interface IAuthResponse {
  access_token: string;
}

export interface IUser {
  id: number;
  username: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IDemonstration {
  id: number;
  startDate: string;
  endDate: string;
  title: string;
  description: string;
  courses: ICourse[];
  zones: IZone[];
  createdAt: string;
  updatedAt: string;
  equipmentPlacements: IEquipmentPlacement[];
  teams: ITeam[];
  interestPoints: IPointOfInterest[];
  warningPoints: IWarningPoints[];
  status: 'VALIDEE' | 'EN_ATTENTE';
}

export interface ICourse {
  id: number;
  eventId: number;
  name: string;
  route: ICoordinates[];
  startDate: string;
  endDate: string;
  color: string;
  distance: number;
  minSpeed: number;
  highSpeed: number;
  createdAt: string;
  updatedAt: string;
}

export interface ITeam {
  id: number;
  name: string;
  eventId: number;
  createdAt: string;
  updatedAt: string;
  members: ITeamMember[];
}

export interface ITeamMember {
  id: number;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
}

export interface IWarningPoints {
  id: number;
  eventId: number;
  coordinates: ICoordinates;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface IZone {
  id: number;
  eventId: number;
  name: string;
  description: string;
  coordinates: ICoordinates[];
  createdAt: string;
  updatedAt: string;
}
