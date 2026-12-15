import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { skip } from 'rxjs';
import { ThemeService } from './services/theme';
import { ConnectivityService } from './services/connectivity';
import { SyncService } from './services/sync';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  // dua tombol pada ion-alert konfirmasi logout (contoh pemakaian ion-alert seperti diajarkan di kelas)
  logoutButtons = [
    { text: 'Batal', role: 'cancel' },
    {
      text: 'Ya, Logout',
      role: 'confirm',
      handler: () => {
        // Simulasi logout: kembali ke Dashboard (tidak ada backend/auth pada UTS ini)
        this.router.navigate(['/tabs/dashboard']);
      },
    },
  ];

  // Splash screen dalam aplikasi: tampil sebentar lalu memudar
  showSplash = signal(true);
  splashFading = signal(false);

  constructor(
    public themeService: ThemeService,
    private router: Router,
    connectivity: ConnectivityService,
    sync: SyncService,
    private toastController: ToastController
  ) {
    setTimeout(() => this.splashFading.set(true), 1200);
    setTimeout(() => this.showSplash.set(false), 1700);

    // Beri tahu pengguna saat koneksi putus
    connectivity.online$.pipe(skip(1)).subscribe((online) => {
      if (!online) this.showToast('Anda sedang offline. Menampilkan data yang tersimpan.', 'warning');
    });
    // Sinkronisasi otomatis berjalan di SyncService saat koneksi kembali; tampilkan hasilnya
    sync.result$.subscribe((ok) =>
      this.showToast(
        ok
          ? 'Koneksi kembali. Data berhasil disinkronkan.'
          : 'Koneksi kembali, tetapi sinkronisasi gagal. Tarik layar untuk memuat ulang.',
        ok ? 'success' : 'danger'
      )
    );
  }

  private async showToast(message: string, color: string) {
    const t = await this.toastController.create({ message, color, duration: 3000, position: 'top' });
    await t.present();
  }
}
