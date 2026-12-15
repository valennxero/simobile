import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { ApiStateComponent } from './api-state.component';

@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [ApiStateComponent],
  exports: [ApiStateComponent],
})
export class SharedModule {}
