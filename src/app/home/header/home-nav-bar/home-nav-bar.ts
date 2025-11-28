import { Component, inject } from '@angular/core'
import { RouterLink, RouterLinkActive } from '@angular/router'
import { LucideAngularModule, Map, Users, XIcon, QrCodeIcon, DoorOpen } from 'lucide-angular'
import { ApiService } from '@services/API/api'
import { ApiResponse, IQrCode } from '@interfaces/response-types'

@Component({
  selector: 'app-home-nav-bar',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
  standalone: true,
})
export class HomeNavBar {
  readonly Map = Map
  readonly UsersIcon = Users
  protected readonly localStorage = localStorage

  readonly XIcon = XIcon
  readonly QrCodeIcon = QrCodeIcon
  readonly DoorIcon = DoorOpen

  private api = inject(ApiService)

  isModalOpen = false
  qrCodeUrl = ''
  loading = false

  openModal() {
    this.isModalOpen = true

    if (this.qrCodeUrl || this.loading) return

    this.loading = true

    this.api.get<IQrCode>('IP').subscribe((res: ApiResponse<IQrCode>) => {
      if (res.success && res.data) {
        console.log('QR Code reçu :', res.data)
        this.qrCodeUrl = res.data.qr
      } else {
        console.error('Erreur API :', res.error)
      }

      this.loading = false
    })
  }

  closeModal() {
    this.isModalOpen = false
  }

  doDisconnect() {
    localStorage.removeItem('access_token')
    window.location.reload()
  }
}
