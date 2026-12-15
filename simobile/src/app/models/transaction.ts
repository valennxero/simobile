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
  date: string; 
  customer: Customer;
  items: TransactionItem[];
  total: number;
}

export interface CheckoutResult {
  transaction: Transaction;
  stockUpdated: boolean;
}
