import React, { useState } from 'react';
import { Kitab, Santri, LostBookPurchase, ThemeType } from '../types';
import { formatRupiah, generateWhatsAppLink } from '../utils';
import { ShoppingBag, Users, ShieldAlert, Check, RefreshCw, Send, Trash2, Search, User, Landmark, DollarSign, Calendar, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface LostBookModuleProps {
  santriList: Santri[];
  kitabList: Kitab[];
  purchases: LostBookPurchase[];
  onAddPurchase: (purchase: Omit<LostBookPurchase, 'id'>) => void;
  onTogglePaymentStatus: (purchaseId: string) => void;
  onDeletePurchase: (purchaseId: string) => void;
  theme: ThemeType;
  treasurerPhone?: string;
  onUpdateTreasurerPhone?: (phone: string) => void;
  selectedSantriId?: string;
  onSelectSantriId?: (id: string) => void;
}

export default function LostBookModule({
  santriList,
  kitabList,
  purchases,
  onAddPurchase,
  onTogglePaymentStatus,
  onDeletePurchase,
  theme,
  treasurerPhone = '08987654321',
  onUpdateTreasurerPhone,
  selectedSantriId: propSelectedSantriId,
  onSelectSantriId
}: LostBookModuleProps) {
  const [selectedSantriId, setSelectedSantriId] = useState(propSelectedSantriId || '');
  const [selectedKitabId, setSelectedKitabId] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'Lunas' | 'Belum Lunas'>('Lunas');
  const [note, setNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentGeneratedWALink, setRecentGeneratedWALink] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastSubmittedText, setLastSubmittedText] = useState('');

  // Form student search/filters
  const [formClassFilter, setFormClassFilter] = useState('');
  const [formNameSearch, setFormNameSearch] = useState('');

  React.useEffect(() => {
    if (propSelectedSantriId) {
      setSelectedSantriId(propSelectedSantriId);
      const chosen = santriList.find(s => s.id === propSelectedSantriId);
      if (chosen) {
        setFormClassFilter(chosen.class);
        setFormNameSearch(chosen.name);
      }
    }
  }, [propSelectedSantriId, santriList]);

  const handleSelectSantri = (id: string) => {
    setSelectedSantriId(id);
    if (onSelectSantriId) {
      onSelectSantriId(id);
    }
  };

  const isMinecraft = theme === 'minecraft';

  // Get active selected santri and kitab details
  const activeSantri = santriList.find(s => s.id === selectedSantriId);
  const activeKitab = kitabList.find(k => k.id === selectedKitabId);

  // Unique classes for form filter
  const formClasses = Array.from(new Set(santriList.map(s => s.class))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  // Filtered santri list for the form select
  const filteredFormSantri = santriList.filter(s => {
    const matchClass = formClassFilter ? s.class === formClassFilter : true;
    const matchName = formNameSearch ? s.name.toLowerCase().includes(formNameSearch.toLowerCase()) : true;
    return matchClass && matchName;
  });

  // Filtered purchases recapitulation
  const filteredPurchases = purchases.filter(p => 
    p.santriName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.santriClass.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Financial KPIs
  const totalPurchased = purchases.length;
  const totalLunasRevenue = purchases.filter(p => p.paymentStatus === 'Lunas').reduce((sum, p) => sum + p.price, 0);
  const totalUnpaidAmount = purchases.filter(p => p.paymentStatus === 'Belum Lunas').reduce((sum, p) => sum + p.price, 0);

  // Handle Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSantriId || !selectedKitabId || !activeSantri || !activeKitab) return;

    const newPurchaseData = {
      santriId: selectedSantriId,
      santriName: activeSantri.name,
      santriClass: activeSantri.class,
      bookId: selectedKitabId,
      bookTitle: activeKitab.title,
      price: activeKitab.price,
      date: new Date().toISOString().split('T')[0],
      paymentStatus,
      note: note || 'Pembelian buku pengganti karena hilang'
    };

    onAddPurchase(newPurchaseData);

    // Prepare WhatsApp Message for Bendahara
    const waText = `🟢 *LAPORAN LIVE BENDAHARA - PEMBELIAN KITAB PENGGANTI* 🟢\n\n` +
      `Tim Distribusi melaporkan pengeluaran kitab karena kasus kehilangan/rusak:\n\n` +
      `👤 *Santri:* ${activeSantri.name}\n` +
      `🆔 *NIS:* ${activeSantri.nis}\n` +
      `🏫 *Kelas:* ${activeSantri.class}\n` +
      `📚 *Kitab:* *${activeKitab.title}* [${activeKitab.subject}]\n` +
      `💰 *Harga:* *${formatRupiah(activeKitab.price)}*\n` +
      `💳 *Status:* *${paymentStatus}*\n` +
      `📝 *Catatan:* ${note || 'Buku hilang, beli baru.'}\n\n` +
      `_Harap bendahara mencatat administrasi pembayaran masuk. Terima kasih._`;

    const waLink = generateWhatsAppLink(treasurerPhone, waText);
    
    setRecentGeneratedWALink(waLink);
    setLastSubmittedText(waText);
    setShowSuccessModal(true);

    // Reset Form
    setSelectedKitabId('');
    setNote('');
  };

  const handleOpenWALink = () => {
    if (recentGeneratedWALink) {
      window.open(recentGeneratedWALink, '_blank');
    }
  };

  // Theme-specific styles
  const cardStyle = isMinecraft
    ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] p-5 rounded-none minecraft-border shadow"
    : theme === 'modern-dark'
      ? "bg-slate-900/90 border border-slate-800 text-white p-5 rounded-2xl shadow-xl backdrop-blur-sm"
      : "bg-white border border-slate-100 text-slate-800 p-5 rounded-2xl shadow-sm";

  const buttonPrimary = isMinecraft
    ? "w-full bg-[#5c8e32] hover:bg-[#4d7727] text-white border-b-4 border-[#335317] font-pixel text-lg py-2.5 uppercase tracking-wider cursor-pointer"
    : "w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3 px-4 font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm";

  return (
    <div className="space-y-6">
      
      {/* Financial Overview Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`${cardStyle} flex items-center gap-4`}>
          <div className="p-3 bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <ShoppingBag size={24} />
          </div>
          <div>
            <span className={`text-[10px] uppercase font-bold text-slate-400 block ${isMinecraft ? 'font-mono' : ''}`}>Total Pergantian</span>
            <span className={`text-xl font-extrabold ${
              isMinecraft 
                ? 'font-pixel text-2xl' 
                : theme === 'modern-light'
                  ? 'text-indigo-600 font-black'
                  : 'text-slate-900 dark:text-white'
            }`}>{totalPurchased} Transaksi</span>
          </div>
        </div>

        <div className={`${cardStyle} flex items-center gap-4`}>
          <div className="p-3 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Landmark size={24} />
          </div>
          <div>
            <span className={`text-[10px] uppercase font-bold text-slate-400 block ${isMinecraft ? 'font-mono' : ''}`}>Uang Masuk (Lunas)</span>
            <span className={`text-xl font-extrabold text-emerald-600 dark:text-emerald-400 ${isMinecraft ? 'font-pixel text-2xl' : ''}`}>
              {formatRupiah(totalLunasRevenue)}
            </span>
          </div>
        </div>

        <div className={`${cardStyle} flex items-center gap-4`}>
          <div className="p-3 bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
            <ShieldAlert size={24} />
          </div>
          <div>
            <span className={`text-[10px] uppercase font-bold text-slate-400 block ${isMinecraft ? 'font-mono' : ''}`}>Piutang (Belum Lunas)</span>
            <span className={`text-xl font-extrabold text-amber-600 dark:text-amber-400 ${isMinecraft ? 'font-pixel text-2xl' : ''}`}>
              {formatRupiah(totalUnpaidAmount)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Input Form Beli Buku Hilang (5 Columns wide) */}
        <div className="lg:col-span-5 space-y-4">
          <div className={cardStyle}>
            <h3 className={`text-base font-bold mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 ${
              isMinecraft 
                ? 'font-pixel text-2xl text-white' 
                : theme === 'modern-light' 
                  ? 'text-black font-black' 
                  : 'dark:text-white'
            }`}>
              🛒 Form Ganti Kitab Hilang
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Santri Search & Filter Inputs */}
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl">
                <div>
                  <label className={`block text-[11px] font-semibold mb-1 text-slate-500 dark:text-slate-400 ${isMinecraft ? 'font-mono' : ''}`}>
                    Filter Kelas
                  </label>
                  <select
                    value={formClassFilter}
                    onChange={(e) => {
                      setFormClassFilter(e.target.value);
                      handleSelectSantri('');
                    }}
                    className={`w-full px-2 py-1.5 text-xs border focus:outline-none ${
                      isMinecraft
                        ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-lg focus:ring-1 focus:ring-emerald-500"
                    }`}
                  >
                    <option value="">Semua Kelas</option>
                    {formClasses.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-[11px] font-semibold mb-1 text-slate-500 dark:text-slate-400 ${isMinecraft ? 'font-mono' : ''}`}>
                    Cari Nama Santri
                  </label>
                  <input
                    type="text"
                    placeholder="Ketik nama..."
                    value={formNameSearch}
                    onChange={(e) => {
                      setFormNameSearch(e.target.value);
                      handleSelectSantri('');
                    }}
                    className={`w-full px-2 py-1.5 text-xs border focus:outline-none ${
                      isMinecraft
                        ? "bg-[#1c120c] border-[#4e3527] text-white font-mono placeholder:text-slate-600"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-lg focus:ring-1 focus:ring-emerald-500"
                    }`}
                  />
                </div>
              </div>

              {/* Santri Selection */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isMinecraft ? 'font-mono' : 'text-slate-600 dark:text-slate-300'}`}>
                  Pilih Santri yang Kehilangan
                </label>
                <select
                  value={selectedSantriId}
                  onChange={(e) => {
                    const sId = e.target.value;
                    handleSelectSantri(sId);
                    const chosen = santriList.find(s => s.id === sId);
                    if (chosen) {
                      setFormClassFilter(chosen.class);
                      setFormNameSearch(chosen.name);
                    }
                  }}
                  required
                  className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                    isMinecraft
                      ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                  }`}
                >
                  <option value="">-- Pilih Santri --</option>
                  {filteredFormSantri.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.class})
                    </option>
                  ))}
                  {/* Keep selection visible if filters change */}
                  {selectedSantriId && !filteredFormSantri.some(s => s.id === selectedSantriId) && (
                    (() => {
                      const s = santriList.find(x => x.id === selectedSantriId);
                      return s ? (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.class})
                        </option>
                      ) : null;
                    })()
                  )}
                </select>
              </div>

              {/* Kitab Selection */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isMinecraft ? 'font-mono' : 'text-slate-600 dark:text-slate-300'}`}>
                  Pilih Kitab Pengganti
                </label>
                <select
                  value={selectedKitabId}
                  onChange={(e) => setSelectedKitabId(e.target.value)}
                  required
                  className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                    isMinecraft
                      ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                  }`}
                >
                  <option value="">-- Pilih Kitab --</option>
                  {kitabList.map(k => (
                    <option key={k.id} value={k.id}>
                      {k.title} - {formatRupiah(k.price)} (Stok: {k.stock})
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Auto Display */}
              {activeKitab && (
                <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527]" : "bg-emerald-50/20 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-950/40"
                }`}>
                  <span className="text-slate-400">Harga Kitab Pengganti:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    {formatRupiah(activeKitab.price)}
                  </span>
                </div>
              )}

              {/* Payment Status Checkbox */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isMinecraft ? 'font-mono' : 'text-slate-600 dark:text-slate-300'}`}>
                  Status Pembayaran Saat Ini
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('Lunas')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                      paymentStatus === 'Lunas'
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : isMinecraft ? 'bg-[#1c120c] border-[#4e3527] text-gray-400' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    Lunas
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('Belum Lunas')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                      paymentStatus === 'Belum Lunas'
                        ? 'bg-amber-600 border-amber-600 text-white'
                        : isMinecraft ? 'bg-[#1c120c] border-[#4e3527] text-gray-400' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    Belum Lunas
                  </button>
                </div>
              </div>

              {/* Note / Keterangan */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isMinecraft ? 'font-mono' : 'text-slate-600 dark:text-slate-300'}`}>
                  Catatan / Keterangan Hilang
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="E.g. Hilang saat pulang liburan, Tertinggal di masjid"
                  rows={2}
                  className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                    isMinecraft
                      ? "bg-[#1c120c] border-[#4e3527] text-white font-mono placeholder:text-slate-600"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                  }`}
                />
              </div>

              {/* Treasurer WhatsApp Number Input */}
              <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/40 rounded-xl space-y-1">
                <label className={`block text-[11px] font-bold text-indigo-700 dark:text-indigo-400 ${isMinecraft ? 'font-mono' : ''}`}>
                  📞 Nomor WA Bendahara (Tujuan Kirim)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 08123456789"
                  value={treasurerPhone}
                  onChange={(e) => onUpdateTreasurerPhone && onUpdateTreasurerPhone(e.target.value)}
                  className={`w-full px-2.5 py-1.5 text-xs border focus:outline-none ${
                    isMinecraft
                      ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-lg focus:ring-1 focus:ring-indigo-500"
                  }`}
                />
                <p className="text-[9px] text-slate-400 leading-normal">
                  Laporan transaksi akan otomatis diarahkan ke nomor WhatsApp di atas setelah Anda menekan tombol proses.
                </p>
              </div>

              <button type="submit" className={buttonPrimary}>
                <span>Proses Transaksi & Kirim WA</span>
              </button>

            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Recapitulation Log Dashboard (7 Columns wide) */}
        <div className="lg:col-span-7 space-y-4">
          <div className={cardStyle}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className={`text-base font-bold ${
                  isMinecraft 
                    ? 'font-pixel text-2xl text-white' 
                    : theme === 'modern-light' 
                      ? 'text-black font-black' 
                      : 'dark:text-white'
                }`}>
                  📋 Rekapan Pembelian Kitab Hilang
                </h3>
                <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-400'}`}>
                  Log riwayat penggantian kitab, status keuangan bendahara, dan mutasi santri.
                </p>
              </div>
            </div>

            {/* Filter Search Input */}
            <div className="relative mb-4">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                <Search size={14} />
              </div>
              <input
                type="text"
                placeholder="Cari berdasarkan nama santri atau kitab..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-3 py-1.5 text-xs border focus:outline-none ${
                  isMinecraft
                    ? "bg-[#1c120c] border-[#4e3527] text-white font-mono placeholder:text-slate-600 focus:border-[#e4a115]"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            {/* Table Container */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${
                    isMinecraft 
                      ? "border-[#4e3527] text-gray-400 font-pixel text-sm uppercase" 
                      : "border-slate-100 dark:border-slate-800 text-slate-400 font-semibold"
                  }`}>
                    <th className="py-2.5 px-2">Tanggal</th>
                    <th className="py-2.5 px-2">Santri</th>
                    <th className="py-2.5 px-2">Kitab</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2 text-right">Harga</th>
                    <th className="py-2.5 px-2 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredPurchases.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                      <td className="py-3 px-2 font-mono text-[10px] whitespace-nowrap">{p.date}</td>
                      <td className="py-3 px-2">
                        <p className="font-semibold dark:text-slate-200">{p.santriName}</p>
                        <span className="text-[10px] text-slate-400">Kelas {p.santriClass}</span>
                      </td>
                      <td className="py-3 px-2">
                        <p className="font-semibold dark:text-slate-200">{p.bookTitle}</p>
                        <span className="text-[9px] text-slate-400 italic block leading-tight max-w-[120px] truncate">{p.note}</span>
                      </td>
                      <td className="py-3 px-2">
                        <button
                          onClick={() => onTogglePaymentStatus(p.id)}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer transition-colors ${
                            p.paymentStatus === 'Lunas'
                              ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400'
                              : 'bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400'
                          }`}
                          title="Klik untuk ubah status pembayaran"
                        >
                          {p.paymentStatus}
                        </button>
                      </td>
                      <td className="py-3 px-2 text-right font-bold font-mono text-slate-700 dark:text-slate-300">
                        {formatRupiah(p.price)}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {/* Send WhatsApp reminder */}
                          <button
                            onClick={() => {
                              const waText = `🟢 *MUTASI BENDAHARA - REKAPAN KITAB HILANG* 🟢\n\n` +
                                `Status terkini pembelian kitab pengganti:\n\n` +
                                `👤 *Santri:* ${p.santriName} (Kelas ${p.santriClass})\n` +
                                `📚 *Kitab:* *${p.bookTitle}*\n` +
                                `💰 *Harga:* *${formatRupiah(p.price)}*\n` +
                                `💳 *Status:* *${p.paymentStatus}*\n` +
                                `📅 *Tanggal:* ${p.date}\n\n` +
                                `_Laporan live bendahara dari Tim Distribusi._`;
                              const link = generateWhatsAppLink(treasurerPhone, waText);
                              window.open(link, '_blank');
                            }}
                            className="p-1 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded"
                            title="Kirim ulang mutasi ke WA Bendahara"
                          >
                            <Send size={11} />
                          </button>
                          {/* Delete log */}
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin menghapus log pembelian ini?')) {
                                onDeletePurchase(p.id);
                              }
                            }}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded"
                            title="Hapus log"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPurchases.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-6 text-slate-400">
                        Tidak ada rekapan pembelian yang cocok.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      {/* MODAL SUCCESS WITH WA CTA */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm overflow-hidden p-6 text-center ${
            isMinecraft
              ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] rounded-none minecraft-border"
              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl"
          }`}>
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={24} />
            </div>

            <h3 className={`text-base font-bold ${isMinecraft ? 'font-pixel text-2xl text-white' : 'text-slate-900 dark:text-white'} mb-2`}>
              {isMinecraft ? "TRANSAKSI BERHASIL!" : "Pencatatan Berhasil!"}
            </h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Buku pengganti telah sukses dialokasikan ke database santri (kepemilikan bertambah / timesReceived diupdate).
            </p>

            {/* WA Live Report CTA */}
            <div className={`p-3 rounded-lg text-left text-[11px] mb-4 max-h-[140px] overflow-y-auto font-mono whitespace-pre-wrap leading-normal border ${
              isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-gray-300" : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-slate-800/80"
            }`}>
              {lastSubmittedText}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowSuccessModal(false)}
                className={`flex-1 py-2 text-xs font-bold ${
                  isMinecraft
                    ? "bg-[#4e3527] hover:bg-[#604231] text-[#f4ecd8]"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 rounded-xl"
                }`}
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  handleOpenWALink();
                  setShowSuccessModal(false);
                }}
                className={`flex-1 py-2 text-xs font-bold flex items-center justify-center gap-1 ${
                  isMinecraft
                    ? "bg-[#5c8e32] hover:bg-[#4d7727] text-white"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm"
                }`}
              >
                <Send size={12} />
                Kirim Bendahara
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
