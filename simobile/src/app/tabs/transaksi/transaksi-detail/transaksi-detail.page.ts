import { Subscription } from 'rxjs';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Transaction } from '../../../models/transaction';
import { TransactionService } from '../../../services/transaction';
import { errorMessage } from '../../../services/api-error';

@Component({
  selector: 'app-transaksi-detail',
  templateUrl: './transaksi-detail.page.html',
  styleUrls: ['./transaksi-detail.page.scss'],
  standalone: false,
})
export class TransaksiDetailPage implements OnInit {
  trx?: Transaction;
  id!: number;
  loading = false;
  fromCache = false;
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.id = +params['id'];
      this.load();
    });
  }

  load() {
    this.loading = true;
    this.errorMsg = '';
    this.transactionService.getById(this.id).subscribe({
      next: (t) => {
        this.fromCache = this.transactionService.fromCache;
        this.trx = t;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.trx = undefined;
        this.errorMsg = errorMessage(err);
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
