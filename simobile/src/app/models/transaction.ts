// Struktur JSON bersarang (nested) dari endpoint GET /transactions:
// satu transaksi berisi objek `customer` dan array `items`.
export interface Customer {
  name: string;
  phone: string;
}

export interface TransactionItem {
  productId: number;
  productName: string;
  qty: number;
  price: number;
}

export interface Transaction {
  id: number;
  date: string; // ISO 8601 dari server, mis. "2026-11-30T07:40:00.000Z"
  customer: Customer;
  items: TransactionItem[];
  total: number;
}
