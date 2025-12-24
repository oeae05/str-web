import { Component, inject } from '@angular/core';
import { ApiService } from '@services/API/api';
import { IQrCode, ApiResponse } from '@interfaces/response-types';
import { LucideAngularModule, QrCodeIcon, XIcon } from 'lucide-angular';

@Component({
  selector: 'app-sync-modal',
  imports: [LucideAngularModule],
  templateUrl: './sync-modal.html',
  styleUrl: './sync-modal.scss',
  standalone: true,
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

    this.api.get<IQrCode>('ip').subscribe((res: ApiResponse<IQrCode>) => {
      if (res.success && res.data) {
        this.qrCodeUrl = res.data.qr;
      }

      this.loading = false;
    });
  }

  closeModal() {
    this.isModalOpen = false;
  }
}
