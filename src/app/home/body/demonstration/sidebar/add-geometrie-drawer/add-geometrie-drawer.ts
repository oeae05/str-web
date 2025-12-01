import { Component,OnInit, EventEmitter, Output ,inject} from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LucideAngularModule } from 'lucide-angular';
import {ActivatedRoute} from '@angular/router';
import {IDemonstration} from '@interfaces/response-types';
import {toast} from 'ngx-sonner';
import {ApiService} from '@services/API/api';

@Component({
  selector: 'app-add-geometrie-drawer',
  templateUrl: './add-geometrie-drawer.html',
  styleUrls: ['./add-geometrie-drawer.scss'],
  standalone: true,
  imports: [DragDropModule, LucideAngularModule],
})
export class AddGeometrieDrawer implements OnInit {
  @Output() closeAddGeometrie = new EventEmitter<void>();
  routeId : number | null = null
  route = inject(ActivatedRoute);
  apiService = inject(ApiService);
  demonstration : IDemonstration | undefined

  async ngOnInit(){
    this.routeId =this.route.snapshot.params['id']
    await this.loadDemonstration();

  }

  closeDrawer() {
    this.closeAddGeometrie.emit();
  }

  async loadDemonstration() {
    return new Promise<void>(resolve => {
      this.apiService.get<IDemonstration>(`event/${this.routeId}`).subscribe(res => {
        if (res.success && res.data) {
          this.demonstration = res.data
        } else {
          toast.error('Erreur lors du chargement de la démonstration')
        }
        resolve()
      })
    })
  }
}
