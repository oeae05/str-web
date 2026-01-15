import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LucideAngularModule, XIcon } from 'lucide-angular';
import { IDemonstration, IEquipmentPlacement, ITeam } from '@interfaces/response-types';
import { GanttService } from '@services/timeline/gantt-service';

@Component({
  selector: 'app-equipment-details-modal',
  imports: [DatePipe, LucideAngularModule],
  templateUrl: './equipment-details-modal.html',
  styleUrl: './equipment-details-modal.scss',
  standalone: true,
})
export class EquipmentDetailsModal {
  @Input() placement: IEquipmentPlacement | null = null;
  @Input() event: IDemonstration | null = null;
  @Input() equipmentName: string = '';
  @Output() closed = new EventEmitter<void>();

  protected readonly XIcon = XIcon;

  private ganttService = inject(GanttService);

  openDropdown = signal<'DROPOFF' | 'REMOVE' | null>(null);

  closeModal() {
    this.closed.emit();
  }

  toggleDropdown(actionType: 'DROPOFF' | 'REMOVE') {
    const current = this.openDropdown();
    if (current === actionType) {
      this.openDropdown.set(null);
    } else {
      this.openDropdown.set(actionType);
    }
  }

  isDropdownOpen(actionType: 'DROPOFF' | 'REMOVE'): boolean {
    return this.openDropdown() === actionType;
  }

  getAssignedTeam(actionType: 'DROPOFF' | 'REMOVE'): ITeam | undefined {
    if (!this.placement) return undefined;
    const teamAction = this.ganttService.getTeamActionForPlacement(this.placement.id, actionType);
    if (!teamAction) return undefined;
    return this.event?.teams.find((team) => team.id === teamAction.teamId);
  }

  async assignTeam(action: 'DROPOFF' | 'REMOVE', teamId: number) {
    if (!this.placement || !this.event) return;

    const existingAction = this.ganttService.getTeamActionForPlacement(this.placement.id, action);

    if (existingAction) {
      await this.ganttService.patchTeamAction(existingAction.id, { teamId });
    } else {
      await this.ganttService.createTeamAction({
        teamId,
        eventId: this.event.id,
        equipmentPlacementId: this.placement.id,
        action,
      });
    }
    this.openDropdown.set(null);
  }

  async removeTeamAssignment(actionType: 'DROPOFF' | 'REMOVE') {
    if (!this.placement) return;

    const existingAction = this.ganttService.getTeamActionForPlacement(
      this.placement.id,
      actionType,
    );
    if (existingAction) {
      await this.ganttService.deleteTeamAction(existingAction.id);
    }
    this.openDropdown.set(null);
  }

  getAssignmentStatus(): 'complete' | 'incomplete' {
    if (!this.placement) return 'incomplete';
    const hasDropoff = !!this.ganttService.getTeamActionForPlacement(this.placement.id, 'DROPOFF');
    const hasRemove = !!this.ganttService.getTeamActionForPlacement(this.placement.id, 'REMOVE');
    return hasDropoff && hasRemove ? 'complete' : 'incomplete';
  }
}
