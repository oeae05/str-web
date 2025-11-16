import {Component, Input} from '@angular/core';
import { LucideAngularModule, XIcon } from 'lucide-angular';

@Component({
  selector: 'app-sync-modal',
  imports: [LucideAngularModule],
  templateUrl: './sync-modal.html',
  styleUrl: './sync-modal.scss',
})
export class SyncModal {

  readonly XIcon = XIcon;

  @Input() isOpen = false;

  closeModal() {
    this.isOpen = false;
  }
}
