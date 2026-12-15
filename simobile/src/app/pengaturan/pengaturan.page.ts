import { Component } from '@angular/core';
import { ThemeService } from '../services/theme';

@Component({
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.page.html',
  styleUrls: ['./pengaturan.page.scss'],
  standalone: false,
})
export class PengaturanPage {
  constructor(public themeService: ThemeService) {}

  // Pakai nilai dari event toggle agar tidak saling membalik dengan ngModel
  onToggleDarkMode(ev: Event) {
    this.themeService.setDarkMode((ev as CustomEvent).detail.checked);
  }
}