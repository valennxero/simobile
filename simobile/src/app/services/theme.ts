import { Injectable } from '@angular/core';

const THEME_KEY = 'simobile.theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  isDark = false;

  // Local Storage: pilihan tema gelap/terang dibaca lagi saat aplikasi dibuka
  constructor() {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      saved = null;
    }
    if (saved) {
      this.setDarkMode(saved === 'dark');
    }
  }

  toggleDarkMode(): void {
    this.setDarkMode(!this.isDark);
  }

  setDarkMode(value: boolean): void {
    this.isDark = value;
    document.body.classList.toggle('dark', this.isDark);
    try {
      localStorage.setItem(THEME_KEY, this.isDark ? 'dark' : 'light');
    } catch {
      // abaikan jika localStorage tidak tersedia
    }
  }
}
