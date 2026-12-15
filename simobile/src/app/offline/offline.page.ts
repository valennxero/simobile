import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { ConnectivityService } from '../services/connectivity';

// Halaman fallback sederhana saat aplikasi dibuka offline dan belum ada data tersimpan.
@Component({
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
  standalone: false,
})
export class OfflinePage implements OnInit, OnDestroy {
  private sub?: Subscription;

  constructor(
    private router: Router,
    private connectivity: ConnectivityService,
    private toastController: ToastController
  ) {}

  // Begitu internet kembali, otomatis masuk ke aplikasi
  ngOnInit() {
    this.sub = this.connectivity.reconnected$.subscribe(() => this.router.navigate(['/tabs']));
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  async retry() {
    if (this.connectivity.isOnline) {
      this.router.navigate(['/tabs']);
      return;
    }
    const t = await this.toastController.create({
      message: 'Masih offline. Periksa koneksi internet Anda.',
      duration: 2500,
      color: 'warning',
    });
    await t.present();
  }
}
