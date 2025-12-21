import { Component } from '@angular/core';
import { IDemonstration } from '@interfaces/response-types';
import { OnInit, inject } from '@angular/core';
import { DemonstrationService } from '@services/Demonstration/demonstration';
import { CommonModule } from '@angular/common';
import { DemonstrationFilter } from './demonstration-filter/demonstration-filter';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IDemonstrationFilter } from '@interfaces/demonstration-filter';
import { Check, LucideAngularModule, Plus, XIcon } from 'lucide-angular';
import { MapService } from '@services/map/map.service';

@Component({
  selector: 'app-all-demonstration',
  standalone: true,
  imports: [CommonModule, DemonstrationFilter, FormsModule, LucideAngularModule],
  templateUrl: './all-demonstration.html',
  styleUrl: './all-demonstration.scss',
})
export class AllDemonstration implements OnInit {
  //filtred
  demonstrations: IDemonstration[] = [];
  //all
  private allDemonstrations: IDemonstration[] = [];
  showModal = false;
  demonstationService = inject(DemonstrationService);
  private router = inject(Router);
  readonly plusIcon = Plus;
  private readonly mapService = inject(MapService);

  newDemonstration = {
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    startTime: '00:00',
    endTime: '00:00',
  };
  readonly saveIcon = Check;
  readonly closeIcon = XIcon;

  async ngOnInit() {
    this.allDemonstrations = await this.demonstationService.getAllDemonstration();
    this.demonstrations = this.allDemonstrations;
  }

  async addDemonstration() {
    const startDate = new Date(
      this.newDemonstration.startDate + ' ' + this.newDemonstration.startTime,
    );
    const endDate = new Date(this.newDemonstration.endDate + ' ' + this.newDemonstration.endTime);

    const newDemo = {
      title: this.newDemonstration.title,
      description: this.newDemonstration.description,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    };

    try {
      const addedDemonstration = await this.demonstationService.addDemonstration(
        newDemo as IDemonstration,
      );
      this.allDemonstrations.push(addedDemonstration);
      this.demonstrations = this.allDemonstrations;
      this.showModal = false;
      this.router.navigate(['/home/demonstration', addedDemonstration.id]);
    } catch (error) {
      console.error('Failed to add demonstration:', error);
    }
  }

  goToDemonstration(id: number) {
    this.router.navigate(['/home/demonstration', id]);
  }

  async showDemonstrationRoute(id: number) {
    const demonstration = await this.demonstationService.getDemonstrationById(id);
    if (demonstration && demonstration.eventRoute) {
      this.mapService.drawPolyline(demonstration.eventRoute);
    }
  }

  onFilterChanged(filters: IDemonstrationFilter) {
    let filteredData = this.allDemonstrations;

    if (filters.name) {
      const filterName = filters.name.toLowerCase();
      filteredData = filteredData.filter((demo) => demo.title.toLowerCase().includes(filterName));
    }

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      filteredData = filteredData.filter((demo) => new Date(demo.endDate) >= startDate);
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      filteredData = filteredData.filter((demo) => new Date(demo.startDate) <= endDate);
    }

    this.demonstrations = filteredData;
  }
}
