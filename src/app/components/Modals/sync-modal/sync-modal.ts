import {Component, inject} from '@angular/core';
import {LucideAngularModule, QrCodeIcon, XIcon} from 'lucide-angular';
import {QrCode} from '@services/API/QRCode/qr-code';
import {RouterLinkActive} from '@angular/router';

@Component({
  selector: 'app-sync-modal',
  imports: [LucideAngularModule, RouterLinkActive],
  templateUrl: './sync-modal.html',
  styleUrl: './sync-modal.scss',
})
export class SyncModal {

  readonly XIcon = XIcon;
  readonly QrCodeIcon = QrCodeIcon;

  qrCodeService = inject(QrCode)
  isModalOpen = false;
  qrCodeUrl = '';

  openModal() {
    this.isModalOpen = true;
    if (!this.qrCodeUrl) {
      this.qrCodeService.GetQRCodeUrl().subscribe(url => {
        try {
          if (url.data) {
            this.qrCodeUrl = url.data?.qr;
          }
        } catch (error) {
          console.error('Error fetching QR Code URL:', error);
        }
      });
    }
  }

  closeModal() {
    this.isModalOpen = false;
  }
}
