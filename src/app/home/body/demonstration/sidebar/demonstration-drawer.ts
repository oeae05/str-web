import { Component, EventEmitter, Input, Output, inject } from '@angular/core'
import { CirclePlus, LucideAngularModule, RefreshCw, Search } from 'lucide-angular'
import { IEquipment } from '@interfaces/response-types'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatSelectModule } from '@angular/material/select'
import { MatFormFieldModule } from '@angular/material/form-field'
import { DragDropModule } from '@angular/cdk/drag-drop'
import { MapService } from '@services/map/map.service'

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
  readonly SearchIcon = Search
  readonly RefreshIcon = RefreshCw

  showEquipmentModal = false
  dropdownOpen = false
  selectedEquipments: number[] = []
  searchQuery = ''

  @Input() ListOfEquipments: IEquipment[] = []
  @Output() showModal = new EventEmitter<boolean>()
  @Output() searchQueryChanged = new EventEmitter<string>()
  // Emits a structured selection so the map can zoom to the street
  @Output() streetSelected = new EventEmitter<{ street: string; city?: string; full?: string }>()

  readonly CirclePlus = CirclePlus

  suggestions: { display: string; street: string; city?: string; }[] = []
  suggestionsOpen = false
  // composite key => { street, city, count }
  private streetsIndex: Map<string, { street: string; city?: string; count: number }> | null = null
  private buildingIndex = false
  private debounceTimer: number | undefined
  private readonly mapService = inject(MapService)

  placeNewEquipment() {
    this.showEquipmentModal = true
    this.showModal.emit(this.showEquipmentModal)
    return
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen
  }

  toggleEquipment(id: number) {
    if (this.selectedEquipments.includes(id)) {
      this.selectedEquipments = this.selectedEquipments.filter(e => e !== id)
    } else {
      this.selectedEquipments.push(id)
    }
  }

  onSearchChange(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value
    if (this.debounceTimer !== undefined) {
      clearTimeout(this.debounceTimer)
    }
    this.debounceTimer = window.setTimeout(() => this.updateSuggestions(), 180)
  }

  onEnter() {
    this.searchQueryChanged.emit(this.searchQuery)
    // When pressing enter, we may not have a city: emit street only
    this.streetSelected.emit({ street: this.searchQuery })
    this.suggestionsOpen = false
  }

  applySuggestion(s: { display: string; street: string; city?: string; }) {
    this.searchQuery = s.street
    this.searchQueryChanged.emit(this.searchQuery)
    // Notify map to focus/zoom to this street
    this.streetSelected.emit({ street: s.street, city: s.city, full: s.display })
    this.suggestionsOpen = false
  }

  private normalizeName(s: string) {
    return (s || '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
  }

  private async ensureStreetsIndex(): Promise<void> {
    if (this.streetsIndex || this.buildingIndex) return
    this.buildingIndex = true
    try {
      const pbfMod = await import('pbf')
      const vtMod = await import('@mapbox/vector-tile')
      const Pbf = pbfMod.default || pbfMod
      const VectorTile = vtMod.VectorTile
      const base = '/assets/tiles_strasbourg/14'
      const counts = new Map<string, { street: string; city?: string; count: number }>()
      const xs = [
        '8540','8541','8542','8543','8544','8545','8546','8547',
      ]

      for (const x of xs) {
        const yCandidates = await this.listPbfFiles(`${base}/${x}`)
        for (const f of yCandidates) {
          try {
            const buf = await fetch(`${base}/${x}/${f}`).then(r => r.arrayBuffer())
            const tile = new VectorTile(new Pbf(buf))
            const citiesInTile: string[] = []
            if (tile.layers['place']) {
              const placeLayer = tile.layers['place']
              for (let i = 0; i < placeLayer.length; i++) {
                try {
                  const feature = placeLayer.feature(i)
                  const props = feature.properties || {}
                  const cls = props['class'] && String(props['class']).toLowerCase()
                  if (cls && ['ville','city','town','village','hamlet','suburb','neighbourhood'].includes(cls)) {
                    const nm = props['name'] || props['name:fr'] || props['name:en']
                    if (nm) citiesInTile.push(String(nm))
                  }
                } catch (err) {
                  console.debug('place layer feature error', err)
                }
              }
            }
            Object.keys(tile.layers).forEach(layerName => {
              const layer = tile.layers[layerName]
              for (let i = 0; i < layer.length; i++) {
                try {
                  const feature = layer.feature(i)
                  const props = feature.properties || {}
                  const rawName =
                    props['name'] ||
                    props['name:fr'] ||
                    props['name:en'] ||
                    props['ref'] ||
                    props['label'] ||
                    ''
                  const nm = String(rawName || '').trim()
                  if (!nm) continue
                  const norm = this.normalizeName(nm)
                  if (!norm) continue
                  const allowedPrefixes = [
                    'rue', 'avenue', 'boulevard', 'place', 'impasse',
                    'chemin', 'route', 'allee', 'allée', 'quai', 'cours',
                    'esplanade', 'square', 'passage'
                  ]
                  const prefixRegex = new RegExp('^(' + allowedPrefixes.join('|') + ')\\b')
                  if (!prefixRegex.test(norm)) continue
                  const cityRaw = props['addr:city'] ?? props['is_in:city'] ?? props['city']
                  let city = typeof cityRaw === 'string' ? cityRaw : (typeof cityRaw === 'number' ? String(cityRaw) : undefined)
                  if (!city && citiesInTile.length > 0) city = citiesInTile[0]
                  if (!city) city = 'Strasbourg'
                  const compositeKey = `${nm}||${city || ''}`
                  const existing = counts.get(compositeKey)
                  if (existing) {
                    existing.count += 1
                  } else {
                    counts.set(compositeKey, { street: nm, city, count: 1 })
                  }
                } catch (err) {
                  // ignore single feature errors
                  console.debug('ignore feature error', err)
                }
              }
            })
          } catch (err) {
            // ignore single-file errors
            console.debug('ignore file error', err)
          }
        }
      }

      this.streetsIndex = counts
    } finally {
      this.buildingIndex = false
    }
  }

  private async listPbfFiles(dirUrl: string): Promise<string[]> {
    // Fetch the manifest generated by tools/list-streets.js
    try {
      const base = '/assets/tiles_strasbourg/14'
      const res = await fetch(`${base}/tiles-manifest.json`)
      if (!res.ok) return []
      const manifest: { x: string; files: string[] }[] = await res.json()
      const x = dirUrl.split('/').pop() || ''
      const entry = manifest.find(m => m.x === x)
      return entry ? entry.files : []
    } catch (err) {
      console.debug('manifest fetch error', err)
      return []
    }
  }

  private async updateSuggestions() {
    const q = this.normalizeName(this.searchQuery)
    if (q.length < 3) {
      this.suggestions = []
      this.suggestionsOpen = false
      return
    }

    await this.ensureStreetsIndex()
    const index = this.streetsIndex || new Map<string, { street: string; city?: string; count: number }>()
    const entries = Array.from(index.values())

    const qTokens = q.split(' ').filter(t => t.length > 0)
    const filtered = entries
      .filter(e => {
        const streetN = this.normalizeName(e.street)
        const cityN = this.normalizeName(e.city || '')
        const combined = `${streetN} ${cityN}`.trim()
        // All query tokens must appear somewhere in street or city
        return qTokens.every(tok => streetN.includes(tok) || cityN.includes(tok) || combined.includes(tok))
      })
      .sort((a, b) => {
        const na = this.normalizeName(a.street)
        const nb = this.normalizeName(b.street)
        const cmp = na.localeCompare(nb, 'fr')
        if (cmp !== 0) return cmp
        return b.count - a.count
      })
      .slice(0, 5)
      .map(e => ({
        street: e.street,
        city: e.city,
        display: this.composeDisplay(e.street, e.city),
      }))

    this.suggestions = filtered
    this.suggestionsOpen = this.suggestions.length > 0
  }

  private composeDisplay(street: string, city?: string): string {
    const parts: string[] = []
    if (street) parts.push(street)
    if (city) parts.push(city)
    return parts.join(', ')
  }
}
