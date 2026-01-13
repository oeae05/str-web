import { Component, inject, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@services/API/api';
import { IQrCode, ApiResponse, IDemonstration } from '@interfaces/response-types';
import { LucideAngularModule, XIcon } from 'lucide-angular';

@Component({
  selector: 'app-sync-modal',
  imports: [LucideAngularModule, FormsModule],
  templateUrl: './sync-modal.html',
  styleUrl: './sync-modal.scss',
  standalone: true,
})
export class SyncModal implements OnInit {
  readonly XIcon = XIcon;

  private api = inject(ApiService);

  @Input() event: IDemonstration | null = null;
  @Output() closeQRModal = new EventEmitter<void>();

  qrCodeUrl = '';
  loading = false;
  selectedTeamId: number | null = null;

  selectedOption: 'sync' | 'planning' = 'sync';

  ngOnInit() {
    this.loadQRCode();
  }

  closeModal() {
    this.closeQRModal.emit();
  }

  selectOption(option: 'sync' | 'planning') {
    this.selectedOption = option;
    this.qrCodeUrl = '';

    if (option === 'sync') {
      this.loadQRCode();
    }
  }

  loadQRCode() {
    if (this.loading) return;
    this.loading = true;

    if (this.selectedOption === 'sync') {
      this.getSyncQRCodeURL();
    }
  }

  getSyncQRCodeURL() {
    this.api
      .get<IQrCode>(`event/${this.event?.id}/qrcode`)
      .subscribe((res: ApiResponse<IQrCode>) => {
        if (res.success && res.data) {
          this.qrCodeUrl = res.data.qr;
        }
        this.loading = false;
      });
  }

  getPlanningQRCodeURL(teamId: number | null) {
    if (!teamId) return;

    this.qrCodeUrl = '';
    this.loading = true;

    this.api
      .get<IQrCode>(`event/${this.event?.id}/qrcode?teamId=${teamId}`)
      .subscribe((res: ApiResponse<IQrCode>) => {
        if (res.success && res.data) {
          this.qrCodeUrl = res.data.qr;
        }
        this.loading = false;
      });
  }
}
