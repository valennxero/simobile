import { ChangeDetectorRef, Component } from '@angular/core';
import * as L from 'leaflet';
import { Branch } from '../../models/branch';
import { BranchService } from '../../services/branch';
import { errorMessage } from '../../services/api-error';

// Ikon marker bawaan Leaflet tidak ditemukan otomatis oleh bundler, jadi arahkan ke assets/leaflet
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/leaflet/marker-icon-2x.png',
  iconUrl: 'assets/leaflet/marker-icon.png',
  shadowUrl: 'assets/leaflet/marker-shadow.png',
});

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage {
  branches: Branch[] = [];
  loading = false;
  errorMsg = '';
  fromCache = false;

  private map?: L.Map;
  private markers: Record<number, L.Marker> = {};

  constructor(private branchService: BranchService, private cdr: ChangeDetectorRef) {}

  ionViewDidEnter() {
    this.load();
  }

  ionViewWillLeave() {
    this.map?.remove(); // bersihkan peta supaya bisa dibuat ulang saat tab dibuka lagi
    this.map = undefined;
    this.markers = {};
  }

  load() {
    this.loading = true;
    this.errorMsg = '';
    this.branchService.getAll().subscribe({
      next: (list) => {
        this.branches = list;
        this.fromCache = this.branchService.fromCache;
        this.loading = false;
        this.cdr.detectChanges(); // pastikan <div id="map"> sudah tampil sebelum peta dibuat
        this.initMap();
      },
      error: (err) => {
        this.errorMsg = errorMessage(err);
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private initMap() {
    if (this.map || this.branches.length === 0) return;

    this.map = L.map('map-cabang').setView([this.branches[0].lat, this.branches[0].lng], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    // Satu marker per cabang; klik marker menampilkan popup info cabang
    this.branches.forEach((b) => {
      const marker = L.marker([b.lat, b.lng]).addTo(this.map!);
      marker.bindPopup(
        `<b>${this.esc(b.name)}</b><br>${this.esc(b.address)}<br>` +
          `Jam buka: ${this.esc(b.hours.days)}, ${this.esc(b.hours.open)} - ${this.esc(b.hours.close)}`
      );
      this.markers[b.id] = marker;
    });

    this.map.fitBounds(L.latLngBounds(this.branches.map((b) => [b.lat, b.lng] as L.LatLngTuple)), {
      padding: [40, 40],
    });
    // Ukuran container di Ionic baru final setelah transisi halaman selesai
    setTimeout(() => this.map?.invalidateSize(), 300);
  }

  focus(b: Branch) {
    this.map?.setView([b.lat, b.lng], 16);
    this.markers[b.id]?.openPopup();
  }

  // Hindari injeksi HTML dari data server ke dalam popup
  private esc(text: string): string {
    return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  }
}
