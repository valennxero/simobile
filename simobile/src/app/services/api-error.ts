import { HttpErrorResponse } from '@angular/common/http';

// Mengubah error HTTP menjadi pesan yang mudah dipahami pengguna.
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Tidak dapat terhubung ke server. Periksa koneksi internet atau pastikan backend (json-server) sedang berjalan.';
    }
    if (err.status === 404) {
      return 'Data tidak ditemukan di server.';
    }
    if (err.status >= 500) {
      return 'Server sedang bermasalah. Coba lagi beberapa saat lagi.';
    }
    return `Permintaan gagal (kode ${err.status}).`;
  }
  return 'Terjadi kesalahan yang tidak diketahui.';
}
