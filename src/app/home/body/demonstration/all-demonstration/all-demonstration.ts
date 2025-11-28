import { Component } from '@angular/core'
import { IDemonstration } from '@interfaces/response-types'
import { OnInit, inject } from '@angular/core'
import { DemonstrationService } from '@services/Demonstration/demonstration'
import { CommonModule } from '@angular/common'
import { DemonstrationFilter } from './demonstration-filter/demonstration-filter'

@Component({
  selector: 'app-all-demonstration',
  standalone: true,
  imports: [CommonModule, DemonstrationFilter],
  templateUrl: './all-demonstration.html',
  styleUrl: './all-demonstration.scss',
})
export class AllDemonstration implements OnInit {
  //filtred
  demonstrations: IDemonstration[] = []
  //all
  private allDemonstrations: IDemonstration[] = []

  demonstationService = inject(DemonstrationService)

  async ngOnInit() {
      this.allDemonstrations = await this.demonstationService.getAllDemonstration();
      this.demonstrations = this.allDemonstrations;
  }


  onFilterChanged(filters: any) {

    let filteredData = this.allDemonstrations;

    if (filters.name) {
      const filterName = filters.name.toLowerCase();
      filteredData = filteredData.filter(demo =>
        demo.title.toLowerCase().includes(filterName)
      );
    }

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      filteredData = filteredData.filter(demo => new Date(demo.endDate) >= startDate);
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      filteredData = filteredData.filter(demo => new Date(demo.startDate) <= endDate);
    }

    this.demonstrations = filteredData;
  }
}
