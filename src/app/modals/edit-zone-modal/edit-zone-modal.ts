import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Check, X } from 'lucide-angular';
import { IZone } from '@interfaces/response-types';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-edit-zone-modal',
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './edit-zone-modal.html',
  styleUrl: './edit-zone-modal.scss',
  standalone: true,
})
export class EditZoneModal implements OnInit {
  readonly CheckIcon = Check;
  readonly XIcon = X;

  @Input() zone!: IZone;
  @Output() saved = new EventEmitter<{ name: string; description: string }>();
  @Output() cancelled = new EventEmitter<void>();

  name = '';
  description = '';

  ngOnInit() {
    if (this.zone) {
      this.name = this.zone.name || '';
      this.description = this.zone.description || '';
    }
  }

  save() {
    if (!this.name.trim()) {
      toast.error('Veuillez entrer un nom pour la zone');
      return;
    }

    if (!this.description.trim()) {
      toast.error('Veuillez entrer une description pour la zone');
      return;
    }

    this.saved.emit({
      name: this.name.trim(),
      description: this.description.trim(),
    });
  }

  cancel() {
    this.cancelled.emit();
  }
}
