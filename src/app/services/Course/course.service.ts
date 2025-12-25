import { Injectable, inject } from '@angular/core'
import { ApiService } from '@services/API/api'
import { ICourse, ICoordinates } from '@interfaces/response-types'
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

  createCourse(courseData: CreateCourseRequest): Observable<any> {
    // Calculer la distance automatiquement à partir de la route
    const distance = calculateRouteDistance(courseData.route)

    // Construire le body de la requête avec la distance calculée
    const body = {
      ...courseData,
      distance,
    }

    return this.apiService.post<ICourse>('courses/single', { body })
  }

  deleteCourse(courseId: number): Observable<any> {
    return this.apiService.delete(`courses/${courseId}`)
  }
}
