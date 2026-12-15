import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { ProdukDetailPageRoutingModule } from './produk-detail-routing.module';

import { ProdukDetailPage } from './produk-detail.page';

import { SharedModule } from '../../../shared/shared.module';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    IonicModule,
    ProdukDetailPageRoutingModule
  ],
  declarations: [ProdukDetailPage]
})
export class ProdukDetailPageModule {}
