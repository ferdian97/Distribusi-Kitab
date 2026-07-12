export interface Kitab {
  id: string;
  title: string;
  publisher: string;
  pages: number;
  size: string;
  subject: string;
  level: string; // e.g., "Kelas 7", "Kelas 8", "Kelas 9", "Kelas 10", "Kelas 11", "Kelas 12"
  semester: 1 | 2;
  imageColor: string; // Gradient description for books e.g. "from-amber-700 to-amber-950"
  stock: number;
  minStock: number;
  price: number; // Replacement price
  imageUrl?: string; // Optional direct image url or gdrive url
}

export interface BookDistributionState {
  bookId: string;
  receivedDate: string | null;
  checkedBy: string | null;
  status: 'received' | 'not_received';
  timesReceived: number; // For loss/repurchase counter, e.g., 2 if lost and replaced
}

export interface Santri {
  id: string;
  nis: string;
  name: string;
  class: string; // e.g., "7-A", "7-B", "8-A", "9-B", etc.
  gender: 'L' | 'P';
  program: 'Reguler' | "I'dad" | 'Takhosus';
  yearOfEntry: string;
  distributions: Record<string, BookDistributionState[]>; // key is academicYear, e.g. "2025/2026"
}

export interface LostBookPurchase {
  id: string;
  santriId: string;
  santriName: string;
  santriClass: string;
  bookId: string;
  bookTitle: string;
  price: number;
  date: string;
  paymentStatus: 'Lunas' | 'Belum Lunas';
  note: string;
}

export type ThemeType = 'modern-light' | 'modern-dark' | 'minecraft';
