import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Product } from '../../../models/product';
import { ProductService } from '../../../services/product';
import { errorMessage } from '../../../services/api-error';

@Component({
  selector: 'app-produk-form',
  templateUrl: './produk-form.page.html',
  styleUrls: ['./produk-form.page.scss'],
  standalone: false,
})
export class ProdukFormPage implements OnInit {
  // Reactive Form dengan validasi lengkap:
  // - nama wajib diisi
  // - harga (beli & jual) harus angka dan lebih dari 0
  // - stok tidak boleh negatif
  produkForm: FormGroup;
  editId: number | null = null;
  loading = false; // memuat data produk saat mode edit
  loadError = '';
  saving = false; // menyimpan ke server
  submitError = '';
  cameraError = '';
  photoBase64 = ''; // foto dari kamera, baru diunggah ke server saat form disubmit

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cdr: ChangeDetectorRef,
    private alertController: AlertController
  ) {
    this.produkForm = this.fb.group({
      name: ['', [Validators.required]],
      category: ['', [Validators.required]],
      buyPrice: [null, [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.min(1)]],
      sellPrice: [null, [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.min(1)]],
      stock: [0, [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.min(0)]],
      imageUrl: [''],
    });
  }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editId = +idParam;
      this.loadProduk();
    }
  }

  loadProduk() {
    if (this.editId === null) return;
    this.loading = true;
    this.loadError = '';
    this.productService.getById(this.editId).subscribe({
      next: (produk) => {
        // Reactive Form otomatis mengisi setiap field yang cocok dengan data dari server
        this.produkForm.patchValue(produk);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loadError = errorMessage(err);
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // ---- Camera Handling (Capacitor Camera API) ----
  // Pengguna memilih: ambil foto dari kamera atau upload dari galeri. Hasilnya disimpan
  // sebagai data URL di field imageUrl, lalu ikut tersimpan ke server saat form disubmit.
  async takePhoto() {
    try {
      // Di HP native, cek dulu izin kamera. (Di web, izin diminta browser saat kamera dibuka.)
      if (Capacitor.isNativePlatform()) {
        let status = await Camera.checkPermissions();
        if (status.camera !== 'granted') {
          status = await Camera.requestPermissions({ permissions: ['camera'] });
        }
        if (status.camera === 'denied') {
          await this.showPermissionDenied();
          return;
        }
      }

      // Sama seperti captureImage() di praktikum: hasil berupa base64
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Prompt, // pilihan: Kamera / Galeri
        promptLabelHeader: 'Foto Produk',
        promptLabelPhoto: 'Pilih dari Galeri',
        promptLabelPicture: 'Ambil Foto',
      });

      if (image.base64String) {
        this.photoBase64 = await this.resizeDataUrl('data:image/png;base64,' + image.base64String, 800);
        this.cameraError = '';
      }
    } catch (e) {
      const msg = String((e as { message?: string })?.message ?? e);
      if (/cancel/i.test(msg)) {
        return; // pengguna menutup kamera tanpa memilih foto: bukan error
      }
      if (/denied|permission|notallowed/i.test(msg)) {
        await this.showPermissionDenied();
      } else {
        this.cameraError = 'Kamera tidak dapat digunakan: ' + msg;
      }
    }
    this.cdr.markForCheck();
  }

  removePhoto() {
    this.photoBase64 = '';
    this.produkForm.patchValue({ imageUrl: '' });
  }

  // Gambar yang ditampilkan sebagai pratinjau: foto baru dari kamera, atau URL yang sudah ada
  get previewSrc(): string {
    return this.photoBase64 || this.f['imageUrl'].value || '';
  }

  private async showPermissionDenied() {
    this.cameraError = 'Izin kamera ditolak. Anda masih bisa mengisi URL gambar secara manual.';
    this.cdr.markForCheck();
    const alert = await this.alertController.create({
      header: 'Izin Kamera Ditolak',
      message:
        'Aplikasi tidak bisa mengakses kamera. Aktifkan izin kamera lewat pengaturan browser atau HP ' +
        '(Pengaturan > Izin situs/aplikasi > Kamera > Izinkan), lalu coba lagi. ' +
        'Sementara itu, Anda bisa mengisi URL gambar secara manual.',
      buttons: ['OK'],
    });
    await alert.present();
  }

  // Kecilkan foto agar ukuran data yang dikirim ke server tidak besar
  private resizeDataUrl(dataUrl: string, maxWidth: number): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  get f() {
    return this.produkForm.controls;
  }

  get isEdit(): boolean {
    return this.editId !== null;
  }

  submit() {
    if (this.produkForm.invalid) {
      // Tandai semua field agar pesan error muncul, tanpa menghapus isian yang sudah benar
      this.produkForm.markAllAsTouched();
      return;
    }

    const value = this.produkForm.value;
    const data = {
      name: value.name,
      category: value.category,
      buyPrice: Number(value.buyPrice),
      sellPrice: Number(value.sellPrice),
      stock: Number(value.stock),
      imageUrl: value.imageUrl,
    };

    this.saving = true;
    this.submitError = '';

    if (this.photoBase64) {
      // Alur sama dengan submitpasta() di praktikum: unggah foto dulu, baru simpan datanya
      const fileName = 'produk_' + Date.now();
      this.productService.uploadImage(fileName, this.photoBase64).subscribe({
        next: () => {
          data.imageUrl = this.productService.imageUrlFor(fileName);
          this.saveProduk(data);
        },
        error: (err) => {
          this.saving = false;
          this.submitError = 'Gagal mengunggah foto. ' + errorMessage(err);
          this.cdr.markForCheck();
        },
      });
    } else {
      this.saveProduk(data);
    }
  }

  private saveProduk(data: Omit<Product, 'id'>) {
    const request =
      this.isEdit && this.editId !== null
        ? this.productService.update(this.editId, data)
        : this.productService.add(data);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.cdr.markForCheck();
        this.router.navigate(['/tabs/produk']);
      },
      error: (err) => {
        this.saving = false;
        this.submitError = 'Gagal menyimpan produk. ' + errorMessage(err);
        this.cdr.markForCheck();
      },
    });
  }
}
