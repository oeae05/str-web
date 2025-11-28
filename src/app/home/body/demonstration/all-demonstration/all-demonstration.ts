import { Component } from '@angular/core'
import { IDemonstration } from '@interfaces/response-types'
import { OnInit, inject } from '@angular/core'
import { DemonstrationService } from '@services/Demonstration/demonstration'

@Component({
  selector: 'app-all-demonstration',
  imports: [],
  templateUrl: './all-demonstration.html',
  styleUrl: './all-demonstration.scss',
})
export class AllDemonstration implements OnInit {
  demonstrations: IDemonstration[] = []
  demonstationService = inject(DemonstrationService)

  async ngOnInit() {
    this.demonstrations = await this.demonstationService.getAllDemonstration()
  }
}
