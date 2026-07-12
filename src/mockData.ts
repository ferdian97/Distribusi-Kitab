import { Kitab, Santri, LostBookPurchase } from './types';

export const INITIAL_KITABS: Kitab[] = [
  // Kelas 7
  {
    id: 'k1',
    title: 'Safinatun Najah',
    publisher: 'Darul Ihsan',
    pages: 96,
    size: 'A5',
    subject: 'Fiqih',
    level: 'Kelas 7',
    semester: 1,
    imageColor: 'from-emerald-700 to-emerald-900',
    stock: 45,
    minStock: 15,
    price: 35000,
  },
  {
    id: 'k2',
    title: 'Matan Al-Jurumiyah',
    publisher: 'Darul Ulum',
    pages: 64,
    size: 'A5',
    subject: 'Nahwu',
    level: 'Kelas 7',
    semester: 1,
    imageColor: 'from-blue-700 to-blue-900',
    stock: 60,
    minStock: 15,
    price: 25000,
  },
  {
    id: 'k3',
    title: 'Kitab Al-Tijanddarori',
    publisher: 'Darul Kutub',
    pages: 48,
    size: 'A5',
    subject: 'Tauhid',
    level: 'Kelas 7',
    semester: 1,
    imageColor: 'from-purple-700 to-purple-900',
    stock: 8, // Low Stock Alert
    minStock: 12,
    price: 20000,
  },
  {
    id: 'k4',
    title: 'Taysirul Kholaq',
    publisher: 'Dar Al-Hadith',
    pages: 80,
    size: 'A5',
    subject: 'Akhlaq',
    level: 'Kelas 7',
    semester: 1,
    imageColor: 'from-red-700 to-red-900',
    stock: 35,
    minStock: 10,
    price: 30000,
  },
  {
    id: 'k5',
    title: 'Amtsilah Tashrifiyah',
    publisher: 'Tebuireng Press',
    pages: 112,
    size: 'B5',
    subject: 'Shorof',
    level: 'Kelas 7',
    semester: 1,
    imageColor: 'from-amber-700 to-amber-900',
    stock: 55,
    minStock: 15,
    price: 35000,
  },
  // Kelas 8
  {
    id: 'k6',
    title: 'Sullamut Taufiq',
    publisher: 'Darul Ihsan',
    pages: 120,
    size: 'A5',
    subject: 'Fiqih',
    level: 'Kelas 8',
    semester: 1,
    imageColor: 'from-emerald-800 to-emerald-950',
    stock: 40,
    minStock: 12,
    price: 40000,
  },
  {
    id: 'k7',
    title: 'Nadzom Al-Imrithi',
    publisher: 'Hidayah',
    pages: 88,
    size: 'A5',
    subject: 'Nahwu',
    level: 'Kelas 8',
    semester: 1,
    imageColor: 'from-sky-700 to-sky-950',
    stock: 5, // Low Stock Alert
    minStock: 15,
    price: 30000,
  },
  {
    id: 'k8',
    title: 'Aqidatul Awam',
    publisher: 'Al-Haramain',
    pages: 40,
    size: 'A5',
    subject: 'Tauhid',
    level: 'Kelas 8',
    semester: 1,
    imageColor: 'from-indigo-700 to-indigo-950',
    stock: 50,
    minStock: 10,
    price: 18000,
  },
  {
    id: 'k9',
    title: "Ta'limul Muta'allim",
    publisher: 'Dar Al-Maarif',
    pages: 160,
    size: 'A5',
    subject: 'Akhlaq',
    level: 'Kelas 8',
    semester: 1,
    imageColor: 'from-rose-800 to-rose-950',
    stock: 30,
    minStock: 10,
    price: 45000,
  },
  // Kelas 9
  {
    id: 'k10',
    title: 'Fathul Qorib Al-Mujib',
    publisher: 'Darul Minhadj',
    pages: 240,
    size: 'B5',
    subject: 'Fiqih',
    level: 'Kelas 9',
    semester: 1,
    imageColor: 'from-teal-700 to-teal-950',
    stock: 25,
    minStock: 8,
    price: 65000,
  },
  {
    id: 'k11',
    title: 'Alfiyah Ibnu Malik',
    publisher: 'Darul Kutub',
    pages: 320,
    size: 'B5',
    subject: 'Nahwu',
    level: 'Kelas 9',
    semester: 1,
    imageColor: 'from-slate-700 to-slate-950',
    stock: 3, // Low Stock Alert
    minStock: 10,
    price: 85000,
  },
  {
    id: 'k12',
    title: 'Arbain Al-Nawawiyah',
    publisher: 'Darussalam',
    pages: 72,
    size: 'A5',
    subject: 'Hadits',
    level: 'Kelas 9',
    semester: 1,
    imageColor: 'from-orange-700 to-orange-900',
    stock: 48,
    minStock: 12,
    price: 25000,
  }
];

export const INITIAL_SANTRI: Santri[] = [
  {
    id: 's1',
    nis: '232407001',
    name: 'Muhammad Al-Fatih',
    class: '9-A',
    gender: 'L',
    program: 'Reguler',
    yearOfEntry: '2023',
    distributions: {
      '2023/2024': [
        { bookId: 'k1', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k2', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k3', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k4', receivedDate: '2023-07-22', checkedBy: 'Ust. Shodiq', status: 'received', timesReceived: 2 }, // pernah hilang & ganti
        { bookId: 'k5', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 }
      ],
      '2024/2025': [
        { bookId: 'k6', receivedDate: '2024-07-15', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k7', receivedDate: '2024-07-15', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k8', receivedDate: '2024-07-16', checkedBy: 'Ust. Shodiq', status: 'received', timesReceived: 1 },
        { bookId: 'k9', receivedDate: '2024-07-15', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 }
      ],
      '2025/2026': [
        { bookId: 'k10', receivedDate: '2025-07-10', checkedBy: 'Ust. Hasan', status: 'received', timesReceived: 1 },
        { bookId: 'k11', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 },
        { bookId: 'k12', receivedDate: '2025-07-10', checkedBy: 'Ust. Hasan', status: 'received', timesReceived: 1 }
      ]
    }
  },
  {
    id: 's2',
    nis: '232407002',
    name: 'Ahmad Rafid',
    class: '9-A',
    gender: 'L',
    program: "I'dad",
    yearOfEntry: '2023',
    distributions: {
      '2023/2024': [
        { bookId: 'k1', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k2', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k3', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k4', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k5', receivedDate: '2023-07-20', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 }
      ],
      '2024/2025': [
        { bookId: 'k6', receivedDate: '2024-07-15', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k7', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 },
        { bookId: 'k8', receivedDate: '2024-07-15', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 },
        { bookId: 'k9', receivedDate: '2024-07-15', checkedBy: 'Ust. Rahman', status: 'received', timesReceived: 1 }
      ],
      '2025/2026': [
        { bookId: 'k10', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 },
        { bookId: 'k11', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 },
        { bookId: 'k12', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 }
      ]
    }
  },
  {
    id: 's3',
    nis: '242507015',
    name: 'Siti Fatimah',
    class: '8-B',
    gender: 'P',
    program: 'Takhosus',
    yearOfEntry: '2024',
    distributions: {
      '2024/2025': [
        { bookId: 'k1', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k2', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k3', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k4', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k5', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 }
      ],
      '2025/2026': [
        { bookId: 'k6', receivedDate: '2025-07-12', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k7', receivedDate: '2025-07-12', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k8', receivedDate: '2025-07-12', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k9', receivedDate: '2025-07-12', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 }
      ]
    }
  },
  {
    id: 's4',
    nis: '242507022',
    name: 'Aisyah Humaira',
    class: '8-B',
    gender: 'P',
    program: 'Reguler',
    yearOfEntry: '2024',
    distributions: {
      '2024/2025': [
        { bookId: 'k1', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k2', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k3', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k4', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k5', receivedDate: '2024-07-18', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 }
      ],
      '2025/2026': [
        { bookId: 'k6', receivedDate: '2025-07-12', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k7', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 },
        { bookId: 'k8', receivedDate: '2025-07-12', checkedBy: 'Ustz. Maryam', status: 'received', timesReceived: 1 },
        { bookId: 'k9', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 }
      ]
    }
  },
  {
    id: 's5',
    nis: '252607001',
    name: 'Rizky Pratama',
    class: '7-A',
    gender: 'L',
    program: "I'dad",
    yearOfEntry: '2025',
    distributions: {
      '2025/2026': [
        { bookId: 'k1', receivedDate: '2025-07-11', checkedBy: 'Ust. Shodiq', status: 'received', timesReceived: 1 },
        { bookId: 'k2', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 },
        { bookId: 'k3', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 },
        { bookId: 'k4', receivedDate: '2025-07-11', checkedBy: 'Ust. Shodiq', status: 'received', timesReceived: 1 },
        { bookId: 'k5', receivedDate: null, checkedBy: null, status: 'not_received', timesReceived: 0 }
      ]
    }
  }
];

export const INITIAL_PURCHASES: LostBookPurchase[] = [
  {
    id: 'p1',
    santriId: 's1',
    santriName: 'Muhammad Al-Fatih',
    santriClass: '9-A',
    bookId: 'k4',
    bookTitle: 'Taysirul Kholaq',
    price: 30000,
    date: '2023-11-15',
    paymentStatus: 'Lunas',
    note: 'Buku pertama hilang di masjid. Beli pengganti.',
  },
  {
    id: 'p2',
    santriId: 's2',
    santriName: 'Ahmad Rafid',
    santriClass: '9-A',
    bookId: 'k1',
    bookTitle: 'Safinatun Najah',
    price: 35000,
    date: '2024-02-10',
    paymentStatus: 'Lunas',
    note: 'Robek/basah terkena air hujan, diganti baru.',
  },
  {
    id: 'p3',
    santriId: 's4',
    santriName: 'Aisyah Humaira',
    santriClass: '8-B',
    bookId: 'k1',
    bookTitle: 'Safinatun Najah',
    price: 35000,
    date: '2024-09-02',
    paymentStatus: 'Belum Lunas',
    note: 'Tertinggal di kampung halaman.',
  }
];

export const SUBJECTS_LIST = [
  'Fiqih',
  'Nahwu',
  'Shorof',
  'Tauhid',
  'Akhlaq',
  'Hadits',
  'Tafsir'
];

export const CLASSES_LIST = [
  '7-A',
  '7-B',
  '8-A',
  '8-B',
  '9-A',
  '9-B'
];

export const ACADEMIC_YEARS_LIST = [
  '2023/2024',
  '2024/2025',
  '2025/2026'
];
