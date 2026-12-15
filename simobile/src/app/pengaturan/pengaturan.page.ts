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

  onToggleDarkMode(ev: Event) {
    this.themeService.setDarkMode((ev as CustomEvent).detail.checked);
  }
}