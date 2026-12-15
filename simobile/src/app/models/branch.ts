// Data cabang toko (endpoint GET /branches) - juga nested: `hours` adalah objek di dalam objek.
export interface BranchHours {
  days: string;
  open: string;
  close: string;
}

export interface Branch {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  hours: BranchHours;
}
