import { Component, inject} from '@angular/core'
import { LocalMapComponent } from '@components/local-map/local-map'
import { DemonstrationDrawer } from '@components/Home/demonstration-drawer/demonstration-drawer'
import { ExportButtons } from '@components/Home/export-buttons/export-buttons'
import { PlaceEquipmentModal } from '@components/Modals/place-equipment-modal/place-equipment-modal'
import { toSignal } from '@angular/core/rxjs-interop'
import { ApiService } from '@services/API/api'
import { IEquipment } from '@interfaces/response-types'
import { map } from 'rxjs'


@Component({
  selector: 'app-demonstration-tab',
  imports: [LocalMapComponent, DemonstrationDrawer, ExportButtons, PlaceEquipmentModal],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
})
export class DemonstrationTab {
  displayModalFlag = false
  apiService = inject(ApiService)
  searchQuery = ''

  displayModal($event: boolean) {
    this.displayModalFlag = $event
  }

  onSearch(query: string) {
    this.searchQuery = query
  }

  safetyEquipments = toSignal(
    this.apiService.get<IEquipment[]>('equipments').pipe(map(res => res.data ?? [])),
    { initialValue: [] },
  )
}
