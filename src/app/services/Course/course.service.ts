import { Injectable, inject } from '@angular/core'
import { ApiService } from '@services/API/api'
import { ICourse, ICoordinates, ApiResponse } from '@interfaces/response-types'
import { calculateRouteDistance } from '@utils/distance.utils'
import { Observable } from 'rxjs'

export interface CreateCourseRequest {
  eventId: number
  name: string
  route: ICoordinates[]
  startDate: string
  endDate: string
  color: string
  minSpeed: number
  highSpeed: number
}

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  private apiService = inject(ApiService)

  createCourse(courseData: CreateCourseRequest): Observable<ApiResponse<ICourse>> {
    // Automatically calculate the distance from the route
    const distance = calculateRouteDistance(courseData.route)

    const body = {
      ...courseData,
      distance,
    }

    return this.apiService.post<ICourse>('courses/single', { body })
  }

  deleteCourse(courseId: number): Observable<ApiResponse<unknown>> {
    return this.apiService.delete(`courses/${courseId}`)
  }
}
