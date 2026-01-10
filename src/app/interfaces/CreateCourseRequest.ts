import { ICoordinates } from '@interfaces/response-types';

export interface CreateCourseRequest {
  eventId: number;
  name: string;
  route: ICoordinates[];
  startDate: string;
  endDate: string;
  color: string;
  minSpeed: number;
  highSpeed: number;
}
