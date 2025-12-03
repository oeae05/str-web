import { Component } from '@angular/core'
import { IDemonstration } from '@interfaces/response-types'
import { OnInit, inject } from '@angular/core'
import { DemonstrationService } from '@services/Demonstration/demonstration'
import { CommonModule } from '@angular/common'
import { DemonstrationFilter } from './demonstration-filter/demonstration-filter'
import { FormsModule } from '@angular/forms'
import { Router } from '@angular/router'
import { IDemonstrationFilter } from '@interfaces/demonstration-filter'

@Component({
  selector: 'app-all-demonstration',
  standalone: true,
  imports: [CommonModule, DemonstrationFilter, FormsModule],
  templateUrl: './all-demonstration.html',
  styleUrl: './all-demonstration.scss',
})
export class AllDemonstration implements OnInit {
  //filtred
  demonstrations: IDemonstration[] = []
  //all
  private allDemonstrations: IDemonstration[] = []
  showModal = false
  demonstationService = inject(DemonstrationService)
  private router = inject(Router)

  newDemonstration = {
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
  }

  async ngOnInit() {
    this.allDemonstrations = await this.demonstationService.getAllDemonstration()
    this.demonstrations = this.allDemonstrations
  }

  async addDemonstration() {
    const newDemo: Partial<IDemonstration> = {
      title: this.newDemonstration.title,
      description: this.newDemonstration.description,
      startDate: new Date(
        `${this.newDemonstration.startDate}T${this.newDemonstration.startTime}`,
      ).toISOString(),
      endDate: new Date(
        `${this.newDemonstration.endDate}T${this.newDemonstration.endTime}`,
      ).toISOString(),
      teams: [],
    }

    try {
      const addedDemonstration = await this.demonstationService.addDemonstration(
        newDemo as IDemonstration,
      )
      this.allDemonstrations.push(addedDemonstration)
      this.demonstrations = this.allDemonstrations
      this.showModal = false
      this.router.navigate(['/home/demonstration', addedDemonstration.id])
    } catch (error) {
      console.error('Failed to add demonstration:', error)
    }
  }

  goToDemonstration(id: number) {
    this.router.navigate(['/home/demonstration', id])
  }

  onFilterChanged(filters: IDemonstrationFilter) {
    let filteredData = this.allDemonstrations

    if (filters.name) {
      const filterName = filters.name.toLowerCase()
      filteredData = filteredData.filter(demo => demo.title.toLowerCase().includes(filterName))
    }

    if (filters.startDate) {
      const startDate = new Date(filters.startDate)
      filteredData = filteredData.filter(demo => new Date(demo.endDate) >= startDate)
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate)
      filteredData = filteredData.filter(demo => new Date(demo.startDate) <= endDate)
    }

    this.demonstrations = filteredData
  }
}
