import { HttpErrorResponse } from '@angular/common/http';

// Mengubah error HTTP menjadi pesan yang mudah dipahami pengguna.
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Tidak dapat terhubung ke server. Periksa koneksi internet atau pastikan alamat API (apiUrl) benar dan server backend dapat dijangkau.';
    }
    // Backend PHP mengirim error dalam bentuk {"result":"error","message":"..."} untuk kesalahan 4xx
    const serverMessage = (err.error as { message?: unknown } | null)?.message;
    if (err.status >= 400 && err.status < 500 && typeof serverMessage === 'string') {
      return serverMessage;
    }
    if (err.status === 404) {
      return 'Data tidak ditemukan di server.';
    }
    if (err.status >= 500) {
      return 'Server sedang bermasalah. Coba lagi beberapa saat lagi.';
    }
    return `Permintaan gagal (kode ${err.status}).`;
  }
  // Error dari postForm(): server menjawab result bukan 'success'
  if (err instanceof Error) {
    return err.message;
  }
  return 'Terjadi kesalahan yang tidak diketahui.';
}
