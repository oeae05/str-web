import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CirclePlus, LucideAngularModule, RefreshCw, Search, X } from 'lucide-angular';
import { IEquipment } from '@interfaces/response-types';
import { IStreetSelection, IStreet } from '@interfaces/street-types';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MapService } from '@services/map/map.service';
import { VectorTileService } from '@services/map/vector-tile.service';

@Component({
  selector: 'app-demonstration-drawer',
  imports: [
    LucideAngularModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
    DragDropModule,
  ],
  templateUrl: './demonstration-drawer.html',
  styleUrl: './demonstration-drawer.scss',
  standalone: true,
})
export class DemonstrationDrawer {
  readonly SearchIcon = Search;
  readonly RefreshIcon = RefreshCw;
  readonly CirclePlus = CirclePlus;

  showEquipmentModal = false;
  dropdownOpen = false;
  selectedEquipments: number[] = [];
  searchQuery = '';
  filterEnabled = false;

  @Input() ListOfEquipments: IEquipment[] = [];
  @Output() showModal = new EventEmitter<boolean>();
  @Output() searchQueryChanged = new EventEmitter<string>();
  @Output() equipmentFilterChanged = new EventEmitter<number[] | null>();
  @Output() closed = new EventEmitter<void>();

  // Emits a structured selection so the map can zoom to the street
  @Output() streetSelected = new EventEmitter<IStreetSelection>();
  @Output() filtersReset = new EventEmitter<void>();
  suggestions: IStreetSelection[] = [];
  suggestionsOpen = false;
  // composite key => { street, city, count }
  private streetsIndex: Map<string, IStreet & { count: number }> | null = null;
  private buildingIndex = false;
  private debounceTimer: number | undefined;
  private readonly mapService = inject(MapService);
  private readonly vectorTileService = inject(VectorTileService);

  placeNewEquipment() {
    this.showEquipmentModal = true;
    this.showModal.emit(this.showEquipmentModal);
    return;
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeModal() {
    this.closed.emit();
  }

  toggleEquipment(id: number) {
    if (this.selectedEquipments.includes(id)) {
      this.selectedEquipments = this.selectedEquipments.filter((e) => e !== id);
    } else {
      this.selectedEquipments = [...this.selectedEquipments, id];
    }
    this.emitFilterChange();
  }

  toggleFilterEnabled() {
    this.filterEnabled = !this.filterEnabled;
    if (!this.filterEnabled) {
      this.dropdownOpen = false;
    }
    this.emitFilterChange();
  }

  private emitFilterChange() {
    if (!this.filterEnabled) {
      this.equipmentFilterChanged.emit(null);
    } else {
      this.equipmentFilterChanged.emit(this.selectedEquipments);
    }
  }

  resetFilters() {
    this.searchQuery = '';
    this.selectedEquipments = [];
    this.filterEnabled = false;
    this.dropdownOpen = false;
    this.emitFilterChange();
    this.suggestions = [];
    this.suggestionsOpen = false;
    this.mapService.clearStreetHighlights();
    this.filtersReset.emit();
  }

  onSearchChange(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value;
    if (this.debounceTimer !== undefined) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = window.setTimeout(() => this.updateSuggestions(), 180);
  }

  onEnter() {
    // Normalize query and try to resolve a unique suggestion for this street
    const qNorm = this.vectorTileService.normalizeName(this.searchQuery);
    const matching = (this.suggestions || []).filter(
      (s) => this.vectorTileService.normalizeName(s.street) === qNorm,
    );

    // If exactly one city option exists for this street, select it to ensure correct city
    if (matching.length === 1) {
      this.applySuggestion(matching[0]);
      return;
    }

    // If multiple cities exist for the same street, keep suggestions open and do not emit yet
    if (matching.length > 1) {
      this.suggestionsOpen = true;
      return;
    }

    // Fallback: no suggestion found, emit street only
    this.searchQueryChanged.emit(this.searchQuery);
    this.streetSelected.emit({ street: this.searchQuery });
    this.suggestionsOpen = false;
  }

  applySuggestion(s: IStreetSelection) {
    this.searchQuery = s.street;
    this.searchQueryChanged.emit(this.searchQuery);
    // Notify map to focus/zoom to this street
    this.streetSelected.emit({ street: s.street, city: s.city, full: s.full });
    this.suggestionsOpen = false;
  }

  private async ensureStreetsIndex(): Promise<void> {
    if (this.streetsIndex || this.buildingIndex) return;
    this.buildingIndex = true;
    try {
      const res = await fetch('/assets/streets-index.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}: streets-index.json`);
      const arr: (IStreet & { count: number })[] = await res.json();
      const map = new Map<string, IStreet & { count: number }>();
      for (const e of arr) {
        const key = `${e.street}||${e.city || ''}`;
        const prev = map.get(key);
        if (prev) prev.count += e.count;
        else map.set(key, { street: e.street, city: e.city, count: e.count });
      }
      this.streetsIndex = map;
    } catch {
      this.streetsIndex = new Map();
    } finally {
      this.buildingIndex = false;
    }
  }

  private async updateSuggestions() {
    const q = this.vectorTileService.normalizeName(this.searchQuery);
    if (q.length < 3) {
      this.suggestions = [];
      this.suggestionsOpen = false;
      return;
    }

    await this.ensureStreetsIndex();
    const index = this.streetsIndex || new Map<string, IStreet & { count: number }>();
    const entries = Array.from(index.values());

    const qTokens = q.split(' ').filter((t) => t.length > 0);
    const allowedPrefixes = [
      'rue',
      'avenue',
      'boulevard',
      'place',
      'impasse',
      'chemin',
      'route',
      'allee',
      'allée',
      'quai',
      'cours',
      'esplanade',
      'square',
      'passage',
    ];
    const prefixRegex = new RegExp('^(' + allowedPrefixes.join('|') + ')\\b');

    const filtered = entries
      .filter((e) => {
        const streetN = this.vectorTileService.normalizeName(e.street);
        const cityN = this.vectorTileService.normalizeName(e.city || '');
        if (!prefixRegex.test(streetN)) return false;
        const combined = `${streetN} ${cityN}`.trim();
        // All query tokens must appear somewhere in street or city
        return qTokens.every(
          (tok) => streetN.includes(tok) || cityN.includes(tok) || combined.includes(tok),
        );
      })
      .sort((a, b) => {
        const na = this.vectorTileService.normalizeName(a.street);
        const nb = this.vectorTileService.normalizeName(b.street);
        const cmp = na.localeCompare(nb, 'fr');
        if (cmp !== 0) return cmp;
        return b.count - a.count;
      })
      .slice(0, 10)
      .map((e) => ({
        street: e.street,
        city: e.city,
        full: this.composeDisplay(e.street, e.city),
      }));

    this.suggestions = filtered;
    this.suggestionsOpen = this.suggestions.length > 0;
  }

  private composeDisplay(street: string, city?: string): string {
    const parts: string[] = [];
    if (street) parts.push(street);
    if (city) parts.push(city);
    return parts.join(', ');
  }

  protected readonly XIcon = X;
}
