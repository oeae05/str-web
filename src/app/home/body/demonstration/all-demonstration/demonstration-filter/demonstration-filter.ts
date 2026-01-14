import {
  Component,
  EventEmitter,
  Output,
  inject,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, RotateCcw } from 'lucide-angular';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IDemonstrationFilter } from '@interfaces/demonstration-filter';

@Component({
  selector: 'app-demonstration-filter',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './demonstration-filter.html',
  styleUrl: './demonstration-filter.scss',
})
export class DemonstrationFilter implements OnInit {
  @Output() filterChanged = new EventEmitter<IDemonstrationFilter>();

  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  readonly ReloadIcon = RotateCcw;

  filterForm = this.fb.group({
    name: [''],
    startDate: [''],
    endDate: [''],
  });

  ngOnInit(): void {
    this.filterForm.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(
          (a, b) => JSON.stringify(a) === JSON.stringify(b),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => {
        this.filterChanged.emit({
          name: value.name ?? '',
          startDate: value.startDate ?? '',
          endDate: value.endDate ?? '',
        });
      });
  }

  resetFilter(): void {
    this.filterForm.reset(
      {
        name: '',
        startDate: '',
        endDate: '',
      },
      { emitEvent: true } // important : déclenche valueChanges
    );
  }
}
