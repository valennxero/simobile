import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { TransaksiPageRoutingModule } from './transaksi-routing.module';

import { TransaksiPage } from './transaksi.page';

import { SharedModule } from '../../shared/shared.module';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    IonicModule,
    TransaksiPageRoutingModule
  ],
  declarations: [TransaksiPage]
})
export class TransaksiPageModule {}
