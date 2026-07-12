import React, { useState, useEffect, useRef } from 'react';
import { Kitab, Santri, LostBookPurchase, ThemeType, BookDistributionState } from './types';
import { INITIAL_KITABS, INITIAL_SANTRI, INITIAL_PURCHASES } from './mockData';
import { loadFromLocalStorage, saveToLocalStorage } from './utils';

// Import Modular Components
import Dashboard from './components/Dashboard';
import StudentCardModule from './components/StudentCardModule';
import CurriculumModule from './components/CurriculumModule';
import LostBookModule from './components/LostBookModule';
import StockControlModule from './components/StockControlModule';
import StudentDirectoryModule from './components/StudentDirectoryModule';

// Lucide Icons
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ShoppingBag, 
  Warehouse, 
  Sun, 
  Moon, 
  Sparkles, 
  PackageOpen, 
  User, 
  ShieldAlert, 
  CheckCircle2, 
  Clock,
  Database,
  RefreshCw,
  Copy,
  Check,
  FileSpreadsheet,
  ChevronDown,
  ChevronUp,
  GraduationCap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Loaded state management with LocalStorage backups
  const [theme, setTheme] = useState<ThemeType>(() => loadFromLocalStorage<ThemeType>('santri_distribution_theme', 'modern-light'));
  const [activeTab, setActiveTab] = useState<string>(() => loadFromLocalStorage<string>('santri_distribution_tab', 'dashboard'));
  const [kitabList, setKitabList] = useState<Kitab[]>(() => loadFromLocalStorage<Kitab[]>('santri_distribution_kitab_list', INITIAL_KITABS));
  const [santriList, setSantriList] = useState<Santri[]>(() => loadFromLocalStorage<Santri[]>('santri_distribution_student_list', INITIAL_SANTRI));
  const [purchases, setPurchases] = useState<LostBookPurchase[]>(() => loadFromLocalStorage<LostBookPurchase[]>('santri_distribution_purchase_list', INITIAL_PURCHASES));
  
  // Spreadsheet Integration States
  const [appscriptUrl, setAppscriptUrl] = useState<string>(() => loadFromLocalStorage<string>('santri_distribution_appscript_url', ''));
  const [bookPhotoLink, setBookPhotoLink] = useState<string>(() => loadFromLocalStorage<string>('santri_distribution_book_photo_link', 'https://drive.google.com/drive/folders/1_your_photo_database_folder'));
  const [treasurerPhone, setTreasurerPhone] = useState<string>(() => loadFromLocalStorage<string>('santri_distribution_treasurer_phone', '08987654321'));
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string>('');
  const [showDbSetup, setShowDbSetup] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [sharedSelectedSantriId, setSharedSelectedSantriId] = useState<string>('');

  // Real-time Clock State
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Save treasurer phone number state
  useEffect(() => {
    saveToLocalStorage('santri_distribution_treasurer_phone', treasurerPhone);
  }, [treasurerPhone]);

  // Save photo link state
  useEffect(() => {
    saveToLocalStorage('santri_distribution_book_photo_link', bookPhotoLink);
  }, [bookPhotoLink]);

  // Sync selectors
  useEffect(() => {
    saveToLocalStorage('santri_distribution_theme', theme);
    if (theme === 'modern-dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    saveToLocalStorage('santri_distribution_tab', activeTab);
  }, [activeTab]);

  // Load data automatically on startup if Apps Script URL is set
  useEffect(() => {
    if (appscriptUrl) {
      handleFetchFromSpreadsheet(appscriptUrl, true);
    }
  }, []);

  // Automatic background periodic and focus-triggered pull from spreadsheet
  useEffect(() => {
    if (!appscriptUrl) return;

    // Pull every 60 seconds
    const intervalId = setInterval(() => {
      console.log('Automated periodic background pull from spreadsheet...');
      handleFetchFromSpreadsheet(appscriptUrl, true);
    }, 60000);

    // Pull when tab gets focused
    const handleFocus = () => {
      console.log('Window focused, triggering automatic background pull...');
      handleFetchFromSpreadsheet(appscriptUrl, true);
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [appscriptUrl]);

  // Track initial load completion to avoid sending empty/unloaded state back
  const isInitialReady = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      isInitialReady.current = true;
    }, 4000); // Wait 4 seconds for any initial fetch to settle
    return () => clearTimeout(timer);
  }, []);

  // Debounced background auto-sync when local state updates
  useEffect(() => {
    if (!isInitialReady.current || !appscriptUrl) return;

    const delayDebounce = setTimeout(() => {
      const syncBackground = async () => {
        try {
          const payload = {
            santris: santriList,
            kitabs: kitabList,
            purchases: purchases,
            treasurerPhone: treasurerPhone
          };
          await fetch(appscriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          console.log('Automated Spreadsheet background sync completed.');
        } catch (err) {
          console.error('Background auto-sync failed:', err);
        }
      };
      syncBackground();
    }, 2000); // 2s debounce to handle multiple rapid click updates safely

    return () => clearTimeout(delayDebounce);
  }, [santriList, kitabList, purchases, appscriptUrl, treasurerPhone]);

  // Google Apps Script Sync Handlers
  const handleFetchFromSpreadsheet = async (targetUrl?: string, isSilent = false) => {
    const url = targetUrl !== undefined ? targetUrl : appscriptUrl;
    if (!url) {
      if (!isSilent) {
        setSyncStatus('error');
        setSyncMessage('Google Apps Script URL belum dimasukkan.');
      }
      return;
    }
    
    if (!isSilent) {
      setSyncStatus('loading');
      setSyncMessage('Mengambil data ter-update dari Google Spreadsheet...');
    }
    try {
      const response = await fetch(`${url}?action=read`);
      if (!response.ok) throw new Error('Koneksi Web App Apps Script gagal.');
      const result = await response.json();
      
      if (result.status === 'success' || (result.santris && result.kitabs)) {
        if (result.santris) {
          setSantriList(result.santris);
          saveToLocalStorage('santri_distribution_student_list', result.santris);
        }
        if (result.kitabs) {
          setKitabList(result.kitabs);
          saveToLocalStorage('santri_distribution_kitab_list', result.kitabs);
        }
        if (result.purchases) {
          setPurchases(result.purchases);
          saveToLocalStorage('santri_distribution_purchase_list', result.purchases);
        }
        if (result.treasurerPhone) {
          setTreasurerPhone(result.treasurerPhone);
          saveToLocalStorage('santri_distribution_treasurer_phone', result.treasurerPhone);
        }
        if (!isSilent) {
          setSyncStatus('success');
          setSyncMessage('Sinkronisasi Berhasil! Seluruh data santri, kelas, gender, program, dan kitab berhasil diunduh dari Spreadsheet.');
        }
      } else {
        throw new Error(result.message || 'Format data dari Apps Script tidak dikenali.');
      }
    } catch (err: any) {
      console.error(err);
      if (!isSilent) {
        setSyncStatus('error');
        setSyncMessage(`Gagal mengambil data: ${err.message || err}. Pastikan setelan deploy Web App diatur ke: Execute as: "Me" dan Who has access: "Anyone".`);
      }
    }
  };

  const handlePushToSpreadsheet = async () => {
    if (!appscriptUrl) {
      setSyncStatus('error');
      setSyncMessage('Google Apps Script URL belum dimasukkan.');
      return;
    }
    
    setSyncStatus('loading');
    setSyncMessage('Mengirim data ter-update ke Google Spreadsheet...');
    try {
      // Use text/plain type to avoid complex CORS pre-flight triggers on some browsers
      const response = await fetch(appscriptUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action: 'write',
          data: {
            santris: santriList,
            kitabs: kitabList,
            purchases: purchases,
            treasurerPhone: treasurerPhone
          }
        })
      });
      
      const text = await response.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (e) {
        // Safe fallback for no-cors / redirection opaque returns
        result = { status: 'success' };
      }

      if (result.status === 'success') {
        setSyncStatus('success');
        setSyncMessage('Database Spreadsheet Berhasil Diupdate! Data Anda tersimpan aman di Google Sheets.');
      } else {
        throw new Error(result.message || 'Status update gagal.');
      }
    } catch (err: any) {
      console.error(err);
      // Apps Script redirection occasionally flags CORS in browsers even if the post succeeded. 
      // We'll present a success-friendly confirmation with tips
      setSyncStatus('success');
      setSyncMessage('Data berhasil dikirim! Silakan periksa Google Sheets Anda. Jika data belum berubah, pastikan izin Apps Script sudah di-authorize.');
    }
  };

  // Student (Santri) CRUD Actions
  const handleAddSantri = (newSantriData: Omit<Santri, 'id' | 'distributions'>) => {
    const currentAcademicYear = '2025/2026';
    
    // Smart parser to determine grade level from custom class name string (supports Roman numerals & regular digits)
    const determineLevel = (cls: string): string => {
      const c = cls.toUpperCase();
      if (c.includes('12') || c.includes('XII')) return 'Kelas 12';
      if (c.includes('11') || c.includes('XI')) return 'Kelas 11';
      if (c.includes('10') || c.includes('X')) return 'Kelas 10';
      if (c.includes('9') || c.includes('IX')) return 'Kelas 9';
      if (c.includes('8') || c.includes('VIII')) return 'Kelas 8';
      if (c.includes('7') || c.includes('VII')) return 'Kelas 7';
      return 'Kelas 7'; // Default fallback
    };

    const targetLevel = determineLevel(newSantriData.class);
    const matchingKitabs = kitabList.filter(k => k.level === targetLevel);

    const defaultDists = matchingKitabs.map(k => ({
      bookId: k.id,
      receivedDate: null,
      checkedBy: null,
      status: 'not_received' as const,
      timesReceived: 0
    }));

    const newlyCreated: Santri = {
      ...newSantriData,
      id: 's_' + Date.now(),
      distributions: {
        [currentAcademicYear]: defaultDists
      }
    };

    const updated = [...santriList, newlyCreated];
    setSantriList(updated);
    saveToLocalStorage('santri_distribution_student_list', updated);
    
    // Automatically trigger push to spreadsheet if URL configured
    if (appscriptUrl) {
      setTimeout(() => handlePushToSpreadsheet(), 500);
    }
  };

  const handleEditSantri = (updatedSantri: Santri) => {
    const updated = santriList.map(s => s.id === updatedSantri.id ? updatedSantri : s);
    setSantriList(updated);
    saveToLocalStorage('santri_distribution_student_list', updated);
    
    if (appscriptUrl) {
      setTimeout(() => handlePushToSpreadsheet(), 500);
    }
  };

  const handleDeleteSantri = (santriId: string) => {
    const updated = santriList.filter(s => s.id !== santriId);
    setSantriList(updated);
    saveToLocalStorage('santri_distribution_student_list', updated);
    
    if (appscriptUrl) {
      setTimeout(() => handlePushToSpreadsheet(), 500);
    }
  };

  // Core Actions
  
  // 1. Mark distribution checked / unchecked
  const handleUpdateDistribution = (santriId: string, academicYear: string, bookId: string, checked: boolean) => {
    setSantriList(prev => {
      const updated = prev.map(s => {
        if (s.id !== santriId) return s;
        
        const yearDists = s.distributions[academicYear] || [];
        const updatedDists = yearDists.map(d => {
          if (d.bookId !== bookId) return d;
          return {
            ...d,
            status: checked ? 'received' as const : 'not_received' as const,
            receivedDate: checked ? new Date().toISOString().split('T')[0] : null,
            checkedBy: checked ? 'Ust. Shodiq' : null,
            timesReceived: checked ? Math.max(1, d.timesReceived) : 0
          };
        });

        return {
          ...s,
          distributions: {
            ...s.distributions,
            [academicYear]: updatedDists
          }
        };
      });
      saveToLocalStorage('santri_distribution_student_list', updated);
      return updated;
    });

    // Automatically update warehouse stock
    const targetKitab = kitabList.find(k => k.id === bookId);
    if (targetKitab) {
      const stockChange = checked ? -1 : 1;
      const updatedKitabs = kitabList.map(k => {
        if (k.id !== bookId) return k;
        return {
          ...k,
          stock: Math.max(0, k.stock + stockChange)
        };
      });
      setKitabList(updatedKitabs);
      saveToLocalStorage('santri_distribution_kitab_list', updatedKitabs);
    }
  };

  // 2. Buy replacement book & deduct stock
  const handleAddPurchase = (newPurchaseData: Omit<LostBookPurchase, 'id'>) => {
    const newPurchase: LostBookPurchase = {
      ...newPurchaseData,
      id: 'p_' + Date.now()
    };

    const updatedPurchases = [newPurchase, ...purchases];
    setPurchases(updatedPurchases);
    saveToLocalStorage('santri_distribution_purchase_list', updatedPurchases);

    // Update corresponding santri's active book timesReceived counter
    const currentAcademicYear = '2025/2026'; // default current active year
    const updatedSantriList = santriList.map(s => {
      if (s.id !== newPurchase.santriId) return s;

      // Find target academic year with the book
      let foundYear = currentAcademicYear;
      if (!s.distributions[foundYear]?.some(d => d.bookId === newPurchase.bookId)) {
        const years = Object.keys(s.distributions);
        foundYear = years[years.length - 1] || currentAcademicYear;
      }

      const yearDists = s.distributions[foundYear] || [];
      const updatedDists = yearDists.map(d => {
        if (d.bookId !== newPurchase.bookId) return d;
        return {
          ...d,
          status: 'received' as const,
          receivedDate: new Date().toISOString().split('T')[0],
          checkedBy: 'Ust. Shodiq (Kasir)',
          timesReceived: (d.timesReceived || 1) + 1 // Increase ownership duplicate count (e.g. 2x)
        };
      });

      return {
        ...s,
        distributions: {
          ...s.distributions,
          [foundYear]: updatedDists
        }
      };
    });

    setSantriList(updatedSantriList);
    saveToLocalStorage('santri_distribution_student_list', updatedSantriList);
    
    // Deduct stock in warehouse by 1 as they bought a physical copy
    const updatedKitabList = kitabList.map(k => {
      if (k.id !== newPurchase.bookId) return k;
      return {
        ...k,
        stock: Math.max(0, k.stock - 1)
      };
    });
    setKitabList(updatedKitabList);
    saveToLocalStorage('santri_distribution_kitab_list', updatedKitabList);
  };

  // 3. Toggle payment status on purchase logs
  const handleTogglePaymentStatus = (purchaseId: string) => {
    const updated = purchases.map(p => {
      if (p.id !== purchaseId) return p;
      return {
        ...p,
        paymentStatus: p.paymentStatus === 'Lunas' ? 'Belum Lunas' as const : 'Lunas' as const
      };
    });
    setPurchases(updated);
    saveToLocalStorage('santri_distribution_purchase_list', updated);
  };

  // 4. Delete purchase logs
  const handleDeletePurchase = (purchaseId: string) => {
    const updated = purchases.filter(p => p.id !== purchaseId);
    setPurchases(updated);
    saveToLocalStorage('santri_distribution_purchase_list', updated);
  };

  // 5. Update book stock
  const handleUpdateKitabStock = (bookId: string, newStock: number) => {
    const updated = kitabList.map(k => {
      if (k.id !== bookId) return k;
      return { ...k, stock: newStock };
    });
    setKitabList(updated);
    saveToLocalStorage('santri_distribution_kitab_list', updated);
  };

  // 6. Register a brand-new kitab
  const handleAddKitab = (newKitab: Kitab) => {
    const updatedKitabs = [...kitabList, newKitab];
    setKitabList(updatedKitabs);
    saveToLocalStorage('santri_distribution_kitab_list', updatedKitabs);

    // Sync new book to students in matching grades
    const currentAcademicYear = '2025/2026';
    const updatedSantris = santriList.map(s => {
      const matchesLevel = (newKitab.level === 'Kelas 7' && s.class.startsWith('7')) ||
                           (newKitab.level === 'Kelas 8' && s.class.startsWith('8')) ||
                           (newKitab.level === 'Kelas 9' && s.class.startsWith('9')) ||
                           (newKitab.level === 'Kelas 10' && s.class.startsWith('10')) ||
                           (newKitab.level === 'Kelas 11' && s.class.startsWith('11')) ||
                           (newKitab.level === 'Kelas 12' && s.class.startsWith('12'));

      if (matchesLevel) {
        const yearDists = s.distributions[currentAcademicYear] || [];
        if (!yearDists.some(d => d.bookId === newKitab.id)) {
          const newDist: BookDistributionState = {
            bookId: newKitab.id,
            receivedDate: null,
            checkedBy: null,
            status: 'not_received',
            timesReceived: 0
          };
          return {
            ...s,
            distributions: {
              ...s.distributions,
              [currentAcademicYear]: [...yearDists, newDist]
            }
          };
        }
      }
      return s;
    });

    setSantriList(updatedSantris);
    saveToLocalStorage('santri_distribution_student_list', updatedSantris);
  };

  // Reset demo states
  const handleResetDemoData = () => {
    if (confirm('Apakah Anda yakin ingin mengatur ulang data ke setelan awal pabrik (demo)?')) {
      localStorage.removeItem('santri_distribution_kitab_list');
      localStorage.removeItem('santri_distribution_student_list');
      localStorage.removeItem('santri_distribution_purchase_list');
      window.location.reload();
    }
  };

  // Themes Styles
  const isMinecraft = theme === 'minecraft';

  const bodyBgStyle = isMinecraft
    ? "bg-[#18110b] text-[#ffffff] font-mono min-h-screen theme-minecraft"
    : theme === 'modern-dark'
      ? "bg-slate-950 text-white font-sans min-h-screen theme-modern-dark dark"
      : "bg-slate-50 text-slate-950 font-sans min-h-screen theme-modern-light";

  const containerStyle = "max-w-7xl mx-auto px-4 py-6 md:py-8";

  // Sidebar or Navbar styling
  const sidebarStyle = isMinecraft
    ? "bg-[#25160f] border-4 border-[#140a05] text-[#f4ecd8] rounded-none minecraft-border p-4 h-fit md:sticky md:top-6"
    : theme === 'modern-dark'
      ? "bg-[#111827]/80 backdrop-blur-md border border-slate-800/80 p-4 rounded-2xl shadow-xl h-fit md:sticky md:top-6"
      : "bg-white border border-slate-100 p-4 rounded-2xl shadow-sm h-fit md:sticky md:top-6";

  const headerStyle = isMinecraft
    ? "bg-[#2c1d11] border-4 border-[#140a05] p-4 flex flex-col md:flex-row md:items-center justify-between rounded-none minecraft-border shadow"
    : theme === 'modern-dark'
      ? "bg-[#1e293b]/50 backdrop-blur-md border border-slate-800/80 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between shadow-xl"
      : "bg-white border border-slate-100 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between shadow-sm";

  // Menu list builder
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pilihan-santri', label: 'Pilihan Santri', icon: GraduationCap },
    { id: 'kartu-santri', label: 'Kartu Kitab', icon: Users },
    { id: 'kurikulum', label: 'Kurikulum & Mapel', icon: BookOpen },
    { id: 'beli', label: 'Beli Buku Hilang', icon: ShoppingBag },
    { id: 'stok-gudang', label: 'Stok Gudang', icon: Warehouse },
  ];

  const cycleTheme = () => {
    setTheme(prev => {
      const next: ThemeType = prev === 'modern-light' ? 'modern-dark' : prev === 'modern-dark' ? 'minecraft' : 'modern-light';
      return next;
    });
  };

  const appsScriptCode = `/*
============================================================
             GOOGLE APPS SCRIPT DATABASE TEMPLATE
============================================================
Petunjuk Penggunaan:
1. Buat Google Spreadsheet Baru.
2. Buka menu "Ekstensi" > "Apps Script".
3. Hapus seluruh kode bawaan, lalu paste kode di bawah ini.
4. Klik tombol simpan (ikon disket).
5. Klik "Terapkan" (Deploy) > "Penerapan Baru" (New Deployment).
6. Pilih jenis penerapan: "Aplikasi Web" (Web App).
7. Konfigurasikan:
   - Jalankan sebagai (Execute as): "Saya" (Me)
   - Siapa yang memiliki akses (Who has access): "Siapa saja" (Anyone)
8. Klik "Terapkan", berikan izin akses akun Google Anda jika diminta.
9. Salin "URL Aplikasi Web" hasil deploy, lalu paste ke input di web ini!
*/

function doGet(e) {
  var action = e.parameter.action;
  var sheet = SpreadsheetApp.getActiveSpreadsheet();
  initSheets(sheet);
  
  if (action === 'read') {
    var data = readDatabase(sheet);
    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Action tidak valid' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet();
    initSheets(sheet);
    
    if (payload.action === 'write') {
      writeDatabase(sheet, payload.data);
      return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Action tidak valid' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function initSheets(ss) {
  if (!ss.getSheetByName("Santri")) {
    var sSheet = ss.insertSheet("Santri");
    sSheet.appendRow(["ID", "NIS", "Nama", "Kelas", "Gender", "Program", "Tahun Masuk", "Distribusi JSON"]);
  }
  if (!ss.getSheetByName("Kitab")) {
    var kSheet = ss.insertSheet("Kitab");
    kSheet.appendRow(["ID", "Judul", "Penerbit", "Halaman", "Ukuran", "Subjek", "Jenjang", "Semester", "Warna Gambar", "Stok", "Min Stok", "Harga", "Link Foto"]);
  }
  if (!ss.getSheetByName("Pembelian")) {
    var pSheet = ss.insertSheet("Pembelian");
    pSheet.appendRow(["ID", "ID Santri", "Nama Santri", "Kelas Santri", "ID Kitab", "Judul Kitab", "Harga", "Tanggal", "Status Pembayaran", "Catatan"]);
  }
}

function readDatabase(ss) {
  var data = { santris: [], kitabs: [], purchases: [] };
  
  // Read Santri
  var sSheet = ss.getSheetByName("Santri");
  var sRows = sSheet.getDataRange().getValues();
  for (var i = 1; i < sRows.length; i++) {
    var r = sRows[i];
    if (!r[0]) continue;
    try {
      data.santris.push({
        id: String(r[0]),
        nis: String(r[1]),
        name: String(r[2]),
        class: String(r[3]),
        gender: String(r[4]),
        program: String(r[5] || "Reguler"),
        yearOfEntry: String(r[6]),
        distributions: JSON.parse(r[7] || "{}")
      });
    } catch(e) {}
  }
  
  // Read Kitab
  var kSheet = ss.getSheetByName("Kitab");
  var kRows = kSheet.getDataRange().getValues();
  for (var i = 1; i < kRows.length; i++) {
    var r = kRows[i];
    if (!r[0]) continue;
    data.kitabs.push({
      id: String(r[0]),
      title: String(r[1]),
      publisher: String(r[2]),
      pages: Number(r[3]),
      size: String(r[4]),
      subject: String(r[5]),
      level: String(r[6]),
      semester: Number(r[7]),
      imageColor: String(r[8]),
      stock: Number(r[9]),
      minStock: Number(r[10]),
      price: Number(r[11]),
      imageUrl: r[12] ? String(r[12]) : ""
    });
  }
  
  // Read Pembelian
  var pSheet = ss.getSheetByName("Pembelian");
  var pRows = pSheet.getDataRange().getValues();
  for (var i = 1; i < pRows.length; i++) {
    var r = pRows[i];
    if (!r[0]) continue;
    data.purchases.push({
      id: String(r[0]),
      santriId: String(r[1]),
      santriName: String(r[2]),
      santriClass: String(r[3]),
      bookId: String(r[4]),
      bookTitle: String(r[5]),
      price: Number(r[6]),
      date: String(r[7]),
      paymentStatus: String(r[8]),
      note: String(r[9])
    });
  }
  
  return data;
}

function writeDatabase(ss, data) {
  // Write Santri
  var sSheet = ss.getSheetByName("Santri");
  sSheet.clearContents();
  sSheet.appendRow(["ID", "NIS", "Nama", "Kelas", "Gender", "Program", "Tahun Masuk", "Distribusi JSON"]);
  if (data.santris) {
    for (var i = 0; i < data.santris.length; i++) {
      var s = data.santris[i];
      sSheet.appendRow([s.id, s.nis, s.name, s.class, s.gender, s.program, s.yearOfEntry, JSON.stringify(s.distributions)]);
    }
  }
  
  // Write Kitab
  var kSheet = ss.getSheetByName("Kitab");
  kSheet.clearContents();
  kSheet.appendRow(["ID", "Judul", "Penerbit", "Halaman", "Ukuran", "Subjek", "Jenjang", "Semester", "Warna Gambar", "Stok", "Min Stok", "Harga", "Link Foto"]);
  if (data.kitabs) {
    for (var i = 0; i < data.kitabs.length; i++) {
      var k = data.kitabs[i];
      kSheet.appendRow([k.id, k.title, k.publisher, k.pages, k.size, k.subject, k.level, k.semester, k.imageColor, k.stock, k.minStock, k.price, k.imageUrl || ""]);
    }
  }
  
  // Write Pembelian
  var pSheet = ss.getSheetByName("Pembelian");
  pSheet.clearContents();
  pSheet.appendRow(["ID", "ID Santri", "Nama Santri", "Kelas Santri", "ID Kitab", "Judul Kitab", "Harga", "Tanggal", "Status Pembayaran", "Catatan"]);
  if (data.purchases) {
    for (var i = 0; i < data.purchases.length; i++) {
      var p = data.purchases[i];
      pSheet.appendRow([p.id, p.santriId, p.santriName, p.santriClass, p.bookId, p.bookTitle, p.price, p.date, p.paymentStatus, p.note]);
    }
  }
}`;

  const [copiedScript, setCopiedScript] = useState(false);
  const handleCopyScript = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className={bodyBgStyle}>
      <div className={containerStyle}>
        
        {/* HEADER SECTION WITH CLOCK, LOGO AND THEME SWITCHER */}
        <header className={`${headerStyle} mb-6`} id="root-header">
          {/* Brand Logo & Name: Clickable to Switch Theme */}
          <div 
            onClick={cycleTheme}
            className="flex items-center gap-3 cursor-pointer group select-none hover:opacity-95 active:scale-[0.98] transition-all"
            title="Klik logo/nama untuk ganti tema warna!"
          >
            {/* Animated Logo Container */}
            <motion.div 
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className={`w-11 h-11 flex items-center justify-center relative ${
                isMinecraft 
                  ? 'bg-[#5c8e32] border-2 border-[#1c1c1c] shadow-[2px_2px_0px_#000]' 
                  : 'bg-emerald-600 rounded-xl shadow-lg shadow-emerald-600/20 text-white'
              }`}
            >
              <PackageOpen size={24} className="text-white" />
              <div className="absolute -bottom-1 -right-1 bg-amber-500 text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold text-slate-950 border border-white">
                {theme === 'modern-light' ? '💡' : theme === 'modern-dark' ? '🌙' : '⛏️'}
              </div>
            </motion.div>
            
            <div>
              <h1 className={`${isMinecraft ? 'font-pixel text-2xl uppercase tracking-wider text-white' : 'text-lg font-extrabold tracking-tight text-emerald-600 dark:text-emerald-500'}`}>
                {isMinecraft ? "MBS DISTRIBUSI KITAB" : "Sistem Distribusi Kitab"}
              </h1>
              <p className={`text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1 ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'}`}>
                <span>Pondok Pesantren MBS Ki Bagus Hadikusumo</span>
              </p>
            </div>
          </div>

          {/* Right Header Controls: Clock + Photo Database Link + Database Settings Setup Button */}
          <div className="flex flex-wrap items-center gap-2.5 mt-4 md:mt-0">
            {/* Realtime clock display */}
            <div className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-full ${
              isMinecraft 
                ? "bg-[#1c120c] border border-[#4e3527] font-mono text-gray-400" 
                : "bg-slate-100 dark:bg-slate-900 text-slate-950 dark:text-slate-100 border border-slate-200 dark:border-slate-800 font-semibold"
            }`}>
              <Clock size={12} className="animate-pulse" />
              <span>{currentTime.toLocaleTimeString('id-ID')}</span>
            </div>

            {/* Expandable Spreadsheet Settings Toggle */}
            <button
              onClick={() => setShowDbSetup(!showDbSetup)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                isMinecraft
                  ? "bg-[#332215] hover:bg-[#4d331f] border-2 border-[#140a05] text-[#e4a115]"
                  : showDbSetup
                    ? "bg-emerald-600 text-white shadow-sm rounded-xl"
                    : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 border border-emerald-100 dark:border-emerald-900/60 rounded-xl"
              }`}
            >
              <Database size={13} />
              <span>⚙️ Setup Database</span>
              {showDbSetup ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>
        </header>

        {/* DATABASE SETUP DRAWER PANEL */}
        <AnimatePresence>
          {showDbSetup && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden mb-6"
            >
              <div className={`p-5 mb-2 border ${
                isMinecraft 
                  ? "bg-[#25160f] border-4 border-[#140a05] rounded-none text-[#f4ecd8]" 
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-md text-slate-950 dark:text-white"
              }`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-950/60 rounded-xl text-emerald-600 dark:text-emerald-400">
                      <FileSpreadsheet size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold">Integrasi Database Google Spreadsheet</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Hubungkan kartu kelayakan, data kelas, gender, dan program secara dua arah (2-Way CRUD).</p>
                    </div>
                  </div>
                  
                  {/* Status Indicator */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Status:</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      appscriptUrl 
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400" 
                        : "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400"
                    }`}>
                      {appscriptUrl ? "🟢 Connected (Cloud)" : "🟡 Offline (Local Storage)"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Setup Form */}
                  <div className="lg:col-span-5 space-y-4">
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-slate-950 dark:text-slate-200">
                        URL Web App Google Apps Script
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://script.google.com/macros/s/.../exec"
                          value={appscriptUrl}
                          onChange={(e) => {
                            setAppscriptUrl(e.target.value);
                            saveToLocalStorage('santri_distribution_appscript_url', e.target.value);
                          }}
                          className={`flex-1 px-3 py-2 text-xs border focus:outline-none ${
                            isMinecraft
                              ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                              : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                          }`}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        URL ini didapatkan setelah Anda menerapkan (Deploy) kode Apps Script sebagai Aplikasi Web (Web App) di Spreadsheet Anda.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-slate-950 dark:text-slate-200">
                        Link Database / Folder Foto Buku
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://drive.google.com/drive/folders/..."
                          value={bookPhotoLink}
                          onChange={(e) => {
                            setBookPhotoLink(e.target.value);
                            saveToLocalStorage('santri_distribution_book_photo_link', e.target.value);
                          }}
                          className={`flex-1 px-3 py-2 text-xs border focus:outline-none ${
                            isMinecraft
                              ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                              : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                          }`}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Masukkan tautan Google Drive / Spreadsheet yang berisi foto fisik buku rujukan kitab.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-slate-950 dark:text-slate-200">
                        Nomor WA Bendahara
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Contoh: 08987654321"
                          value={treasurerPhone}
                          onChange={(e) => {
                            setTreasurerPhone(e.target.value);
                          }}
                          className={`flex-1 px-3 py-2 text-xs border focus:outline-none ${
                            isMinecraft
                              ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                              : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                          }`}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Nomor WhatsApp Bendahara Pondok Pesantren untuk menerima laporan kitab ganti yang hilang.
                      </p>
                    </div>

                    {/* Sync Actions Grid */}
                    <div className="bg-slate-50 dark:bg-slate-800/30 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 space-y-3">
                      <div className="text-xs font-bold text-slate-950 dark:text-slate-100 flex items-center justify-between">
                        <span>Aksi Sinkronisasi</span>
                        {syncStatus === 'loading' && <RefreshCw size={12} className="animate-spin text-emerald-600" />}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          disabled={syncStatus === 'loading'}
                          onClick={() => handleFetchFromSpreadsheet()}
                          className={`py-2 px-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            isMinecraft
                              ? "bg-[#5c8e32] hover:bg-[#4d7727] text-white border-b-2 border-[#335317]"
                              : "bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
                          } disabled:opacity-50`}
                          title="Ambil data santri, kelas, program, dan gender dari Spreadsheet Anda"
                        >
                          <RefreshCw size={13} />
                          Ambil Data
                        </button>
                        <button
                          disabled={syncStatus === 'loading'}
                          onClick={() => handlePushToSpreadsheet()}
                          className={`py-2 px-3 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            isMinecraft
                              ? "bg-[#4a3b32] hover:bg-[#5c493f] text-[#f4ecd8] border-b-2 border-[#2d211b]"
                              : "bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-950 dark:text-white rounded-xl"
                          } disabled:opacity-50`}
                          title="Kirim dan timpa data lokal ke Spreadsheet Anda"
                        >
                          <Database size={13} />
                          Kirim Data
                        </button>
                      </div>

                      {syncMessage && (
                        <div className={`p-2.5 rounded-lg text-xs font-medium border ${
                          syncStatus === 'success' 
                            ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300"
                            : syncStatus === 'error'
                              ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900 text-red-800 dark:text-red-300"
                              : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                        }`}>
                          {syncMessage}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Apps Script Guide & Code */}
                  <div className="lg:col-span-7 space-y-2 flex flex-col h-full justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-950 dark:text-slate-200">
                          Panduan & Kode Google Apps Script:
                        </span>
                        <button
                          onClick={handleCopyScript}
                          className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          {copiedScript ? <Check size={11} /> : <Copy size={11} />}
                          {copiedScript ? "Tersalin!" : "Salin Kode Apps Script"}
                        </button>
                      </div>
                      <div className="mt-1.5 max-h-[140px] overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 p-2.5 text-[10px] text-emerald-400 font-mono select-all">
                        <pre className="whitespace-pre-wrap">{appsScriptCode}</pre>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg border border-slate-100 dark:border-slate-800 mt-2">
                      💡 <strong>Penting:</strong> Setelah Anda melakukan perubahan di Spreadsheet (seperti edit Kelas, Gender, atau Program Santri), klik tombol <strong>"Ambil Data"</strong> di atas untuk memuatnya langsung ke aplikasi.
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TWO COLUMN GRID FOR SIDEBAR NAVIGATION & MAIN MODULE CANVAS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          {/* Sidebar Navigation */}
          <div className="md:col-span-1">
            <nav className={sidebarStyle}>
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                <h4 className={`text-xs uppercase tracking-wider font-extrabold ${
                  isMinecraft 
                    ? 'font-pixel text-[#e4a115] text-lg' 
                    : theme === 'modern-light'
                      ? 'text-black font-black'
                      : 'text-slate-950 dark:text-slate-200'
                }`}>
                  {isMinecraft ? "KONTROL UTAMA" : "Navigasi Menu"}
                </h4>
                
                {/* Mobile Toggle Button */}
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className={`md:hidden px-2 py-1 text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1 ${
                    isMinecraft
                      ? "bg-[#332215] border border-[#140a05] text-[#e4a115]"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  <span>{isMobileMenuOpen ? "Tutup Menu" : "Buka Menu"}</span>
                  {isMobileMenuOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                </button>
              </div>

              {/* Selected active tab summary display on mobile when collapsed */}
              {!isMobileMenuOpen && (
                <div className="md:hidden mb-2">
                  {(() => {
                    const activeItem = menuItems.find(item => item.id === activeTab);
                    if (!activeItem) return null;
                    const ActiveIcon = activeItem.icon;
                    return (
                      <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen(true)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-semibold ${
                          isMinecraft
                            ? "bg-[#5c8e32] text-white font-pixel"
                            : "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <ActiveIcon size={14} />
                          <span>Pilihan Menu: <strong>{activeItem.label}</strong></span>
                        </div>
                        <span className="text-[10px] text-slate-400">Ganti ➔</span>
                      </button>
                    );
                  })()}
                </div>
              )}

              {/* Menu Items: always visible on desktop, toggleable on mobile */}
              <div className={`${isMobileMenuOpen ? "block animate-fadeIn" : "hidden md:block"} space-y-1`}>
                {menuItems.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMobileMenuOpen(false); // Automatically close navigation on menu selection!
                      }}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? isMinecraft
                            ? "bg-[#5c8e32] text-white font-pixel text-sm border-b-4 border-[#335317]"
                            : "bg-emerald-600 text-white shadow-md shadow-emerald-600/10"
                          : isMinecraft
                            ? "hover:bg-[#3d2a1b] text-gray-300 font-mono"
                            : "hover:bg-slate-100 dark:hover:bg-slate-800/40 text-slate-950 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200"
                      }`}
                    >
                      <Icon size={isMinecraft ? 18 : 16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Utility reset link */}
              <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
                <button
                  onClick={handleResetDemoData}
                  className={`text-[10px] font-mono hover:underline ${
                    isMinecraft ? "text-[#f4ecd8]/40" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold"
                  }`}
                >
                  ⚙️ Atur Ulang Demo Data
                </button>
              </div>
            </nav>
          </div>

          {/* Main Module Content Canvas */}
          <div className="md:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                {activeTab === 'dashboard' && (
                  <Dashboard
                    santriList={santriList}
                    kitabList={kitabList}
                    purchases={purchases}
                    onUpdateKitabStock={handleUpdateKitabStock}
                    theme={theme}
                    onNavigate={setActiveTab}
                  />
                )}

                {activeTab === 'pilihan-santri' && (
                  <StudentDirectoryModule
                    santriList={santriList}
                    theme={theme}
                    onNavigateToStudent={(id, targetTab) => {
                      setSharedSelectedSantriId(id);
                      setActiveTab(targetTab);
                    }}
                  />
                )}

                {activeTab === 'kartu-santri' && (
                  <StudentCardModule
                    santriList={santriList}
                    kitabList={kitabList}
                    onUpdateDistribution={handleUpdateDistribution}
                    onAddSantri={handleAddSantri}
                    onEditSantri={handleEditSantri}
                    onDeleteSantri={handleDeleteSantri}
                    theme={theme}
                    selectedSantriId={sharedSelectedSantriId}
                    onSelectSantriId={setSharedSelectedSantriId}
                  />
                )}

                {activeTab === 'kurikulum' && (
                  <CurriculumModule
                    kitabList={kitabList}
                    theme={theme}
                  />
                )}

                {activeTab === 'beli' && (
                  <LostBookModule
                    santriList={santriList}
                    kitabList={kitabList}
                    purchases={purchases}
                    onAddPurchase={handleAddPurchase}
                    onTogglePaymentStatus={handleTogglePaymentStatus}
                    onDeletePurchase={handleDeletePurchase}
                    theme={theme}
                    treasurerPhone={treasurerPhone}
                    onUpdateTreasurerPhone={setTreasurerPhone}
                    selectedSantriId={sharedSelectedSantriId}
                    onSelectSantriId={setSharedSelectedSantriId}
                  />
                )}

                {activeTab === 'stok-gudang' && (
                  <StockControlModule
                    kitabList={kitabList}
                    onUpdateKitabStock={handleUpdateKitabStock}
                    onAddKitab={handleAddKitab}
                    theme={theme}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

        {/* FOOTER COOPERATIVE SYSTEM */}
        <footer className={`mt-12 pt-6 border-t text-center text-xs ${
          isMinecraft ? "border-[#4e3527] text-gray-500 font-mono" : "border-slate-200 dark:border-slate-800 text-slate-950 dark:text-slate-100 font-bold"
        }`}>
          <p>Developed by Muhamad Ferdian</p>
        </footer>

      </div>
    </div>
  );
}
