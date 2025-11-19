import { Component, inject } from '@angular/core';
import {ApiResponse, ApiService} from '@services/API/api';
import { IQrCode } from '@interfaces/response-types';
import { LucideAngularModule, QrCodeIcon, XIcon } from 'lucide-angular';
import { RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sync-modal',
  imports: [LucideAngularModule, RouterLinkActive],
  templateUrl: './sync-modal.html',
  styleUrl: './sync-modal.scss',
})
export class SyncModal {

  readonly XIcon = XIcon;
  readonly QrCodeIcon = QrCodeIcon;

  private api = inject(ApiService);

  isModalOpen = false;
  qrCodeUrl = '';
  loading = false;

  openModal() {
    this.isModalOpen = true;

    if (this.qrCodeUrl || this.loading) return;

    this.loading = true;

    this.api.get<IQrCode>("ip").subscribe((res: ApiResponse<IQrCode>) => {

      if (res.success && res.data) {
        console.log("QR Code reçu :", res.data);
        this.qrCodeUrl = res.data.qr;
      } else {
        console.error("Erreur API :", res.error);
      }

      this.loading = false;
    });
  }

  closeModal() {
    this.isModalOpen = false;
  }
}
