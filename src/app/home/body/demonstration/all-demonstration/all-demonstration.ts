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
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-all-demonstration',
  standalone: true,
  imports: [CommonModule, DemonstrationFilter, FormsModule, LucideAngularModule],
  templateUrl: './all-demonstration.html',
  styleUrl: './all-demonstration.scss',
})
export class AllDemonstration implements OnInit {
  demonstrations: IDemonstration[] = [];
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
    if (
      !this.newDemonstration.startDate ||
      !this.newDemonstration.endDate ||
      !this.newDemonstration.startTime ||
      !this.newDemonstration.endTime
    ) {
      alert('Veuillez renseigner les dates et heures de début et de fin.');
      return;
    }

    const startDate = new Date(
      `${this.newDemonstration.startDate} ${this.newDemonstration.startTime}`,
    );

    const endDate = new Date(
      `${this.newDemonstration.endDate} ${this.newDemonstration.endTime}`,
    );

    if (this.newDemonstration.title === '') {
      toast.error('Le titre de la démonstration ne peut pas être vide.');
      return;
    }

    if (startDate > endDate) {
      toast.error('La date de début ne peut pas être postérieure à la date de fin.');
      return;
    }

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
    if (demonstration && demonstration.courses) {
      this.mapService.drawCourses(demonstration.courses);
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
