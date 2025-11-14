import {Component, Input} from '@angular/core';

@Component({
  selector: 'app-sync-modal',
  imports: [],
  templateUrl: './sync-modal.html',
  styleUrl: './sync-modal.scss',
})
export class SyncModal {

  @Input() isOpen: boolean = false;

  closeModal() {
    this.isOpen = false;
  }
}
