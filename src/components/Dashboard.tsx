import React, { useState } from 'react';
import { Kitab, Santri, LostBookPurchase, ThemeType } from '../types';
import { formatRupiah } from '../utils';
import { BookOpen, Users, AlertTriangle, ShoppingCart, ArrowRight, Layers, Plus, Minus, Search, CheckCircle2, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  santriList: Santri[];
  kitabList: Kitab[];
  purchases: LostBookPurchase[];
  onUpdateKitabStock: (bookId: string, newStock: number) => void;
  theme: ThemeType;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({
  santriList,
  kitabList,
  purchases,
  onUpdateKitabStock,
  theme,
  onNavigate
}: DashboardProps) {
  const [selectedStockStatus, setSelectedStockStatus] = useState<'all' | 'safe' | 'low'>('all');
  const [stockSearchQuery, setStockSearchQuery] = useState('');
  const [selectedKitabDetail, setSelectedKitabDetail] = useState<Kitab | null>(null);

  // Statistics
  const totalSantri = santriList.length;
  const totalKitab = kitabList.length;
  
  // Calculate distribution coverage
  let totalDistributedExpected = 0;
  let totalDistributedReceived = 0;
  santriList.forEach(s => {
    Object.values(s.distributions).forEach(distArray => {
      distArray.forEach(d => {
        totalDistributedExpected++;
        if (d.status === 'received') {
          totalDistributedReceived++;
        }
      });
    });
  });
  const distributionPercentage = totalDistributedExpected > 0 
    ? Math.round((totalDistributedReceived / totalDistributedExpected) * 100) 
    : 0;

  // Lost books details
  const totalLostPurchased = purchases.length;
  const totalRevenueLostBook = purchases.reduce((sum, p) => sum + p.price, 0);

  // Stock counts
  const lowStockKitabs = kitabList.filter(k => k.stock <= k.minStock);
  const safeStockKitabs = kitabList.filter(k => k.stock > k.minStock);

  // Handle stock adjustments
  const handleQuickRestock = (kitabId: string, amount: number) => {
    const k = kitabList.find(item => item.id === kitabId);
    if (k) {
      const newStock = Math.max(0, k.stock + amount);
      onUpdateKitabStock(kitabId, newStock);
      // Update selected modal details if open
      if (selectedKitabDetail && selectedKitabDetail.id === kitabId) {
        setSelectedKitabDetail({ ...k, stock: newStock });
      }
    }
  };

  // Filter books for stock checklist preview
  const filteredStockKitabs = kitabList.filter(k => {
    const matchesSearch = k.title.toLowerCase().includes(stockSearchQuery.toLowerCase()) || 
                          k.subject.toLowerCase().includes(stockSearchQuery.toLowerCase());
    const isLow = k.stock <= k.minStock;
    if (selectedStockStatus === 'low') return matchesSearch && isLow;
    if (selectedStockStatus === 'safe') return matchesSearch && !isLow;
    return matchesSearch;
  });

  // Calculate subject counts
  const subjectDistributionMap: Record<string, number> = {};
  kitabList.forEach(k => {
    subjectDistributionMap[k.subject] = (subjectDistributionMap[k.subject] || 0) + 1;
  });

  const isMinecraft = theme === 'minecraft';

  // Theme-specific styles
  const cardStyle = isMinecraft
    ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] p-5 relative rounded-none minecraft-border shadow-md"
    : theme === 'modern-dark'
      ? "bg-[#1e293b]/90 border border-slate-800 text-white p-5 rounded-2xl shadow-xl backdrop-blur-sm"
      : "bg-white border border-slate-100 text-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow";

  const statCardHeader = isMinecraft 
    ? "font-pixel text-2xl uppercase tracking-wider mb-2 text-[#e4a115]"
    : "text-sm text-slate-400 font-medium mb-1";

  const statCardValue = isMinecraft
    ? "font-pixel text-4xl text-white"
    : theme === 'modern-light'
      ? "text-3xl font-black tracking-tight text-black"
      : "text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white";

  const buttonPrimary = isMinecraft
    ? "bg-[#5c8e32] hover:bg-[#4d7727] active:translate-y-1 text-white border-b-4 border-[#335317] font-pixel text-lg py-2 px-4 uppercase tracking-wider cursor-pointer"
    : "bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2 px-4 font-medium transition-colors flex items-center gap-2 cursor-pointer shadow-sm";

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`${
          isMinecraft 
            ? "bg-[#335317] border-4 border-[#140a05] p-6 text-[#f4ecd8] rounded-none shadow-md" 
            : theme === 'modern-dark'
              ? "bg-gradient-to-r from-emerald-950 to-slate-900 border border-emerald-800/50 p-6 rounded-2xl text-white"
              : "bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 p-6 rounded-2xl text-slate-800"
        } relative overflow-hidden`}
      >
        <div className="relative z-10">
          <h2 className={`${isMinecraft ? 'font-pixel text-4xl' : 'text-2xl font-bold tracking-tight'} mb-2`}>
            {isMinecraft ? "DASHBOARD DISTRIBUSI KITAB" : "Dashboard Sistem Distribusi Kitab"}
          </h2>
        </div>
        {/* Background decorative design */}
        <div className="absolute right-0 bottom-0 opacity-10 translate-x-10 translate-y-10">
          <BookOpen size={240} className="text-emerald-900 dark:text-white" />
        </div>
      </motion.div>

      {/* Grid Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <motion.div whileHover={{ y: -4 }} className={cardStyle} id="stat-santri">
          <div className="flex justify-between items-start">
            <div>
              <p className={statCardHeader}>Total Santri</p>
              <h3 className={statCardValue}>{totalSantri} <span className="text-sm font-normal text-slate-400">Jiwa</span></h3>
            </div>
            <div className={`p-3 ${isMinecraft ? 'bg-[#4e3527]' : 'bg-blue-100 dark:bg-blue-950/40'} text-blue-600 dark:text-blue-400 rounded-xl`}>
              <Users size={isMinecraft ? 30 : 22} />
            </div>
          </div>
          <p className={`mt-3 text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500'} flex items-center gap-1`}>
            Aktif menerima buku tahun ajaran ini
          </p>
        </motion.div>

        {/* Stat 2 */}
        <motion.div whileHover={{ y: -4 }} className={cardStyle} id="stat-kitab">
          <div className="flex justify-between items-start">
            <div>
              <p className={statCardHeader}>Kurikulum Kitab</p>
              <h3 className={statCardValue}>{totalKitab} <span className="text-sm font-normal text-slate-400">Judul</span></h3>
            </div>
            <div className={`p-3 ${isMinecraft ? 'bg-[#4e3527]' : 'bg-emerald-100 dark:bg-emerald-950/40'} text-emerald-600 dark:text-emerald-400 rounded-xl`}>
              <BookOpen size={isMinecraft ? 30 : 22} />
            </div>
          </div>
          <p className={`mt-3 text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500'} flex items-center justify-between`}>
            <span>Tersebar di {Object.keys(subjectDistributionMap).length} Mata Pelajaran</span>
            <button onClick={() => onNavigate('kurikulum')} className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center font-bold">
              Lihat <ArrowRight size={10} className="ml-0.5" />
            </button>
          </p>
        </motion.div>

        {/* Stat 3 */}
        <motion.div whileHover={{ y: -4 }} className={cardStyle} id="stat-dist">
          <div className="flex justify-between items-start">
            <div>
              <p className={statCardHeader}>Cakupan Pembagian</p>
              <h3 className={statCardValue}>{distributionPercentage}%</h3>
            </div>
            <div className={`p-3 ${isMinecraft ? 'bg-[#4e3527]' : 'bg-purple-100 dark:bg-purple-950/40'} text-purple-600 dark:text-purple-400 rounded-xl`}>
              <Layers size={isMinecraft ? 30 : 22} />
            </div>
          </div>
          {/* Custom micro graph progress */}
          <div className="mt-4 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-purple-600 h-full rounded-full" style={{ width: `${distributionPercentage}%` }}></div>
          </div>
          <p className={`mt-2 text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-400'}`}>
            {totalDistributedReceived} dari {totalDistributedExpected} paket kitab diterima
          </p>
        </motion.div>

        {/* Stat 4 */}
        <motion.div whileHover={{ y: -4 }} className={cardStyle} id="stat-lost">
          <div className="flex justify-between items-start">
            <div>
              <p className={statCardHeader}>Ganti Buku Hilang</p>
              <h3 className={statCardValue}>{totalLostPurchased} <span className="text-sm font-normal text-slate-400">Kasus</span></h3>
            </div>
            <div className={`p-3 ${isMinecraft ? 'bg-[#4e3527]' : 'bg-rose-100 dark:bg-rose-950/40'} text-rose-600 dark:text-rose-400 rounded-xl`}>
              <ShoppingCart size={isMinecraft ? 30 : 22} />
            </div>
          </div>
          <p className={`mt-3 text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500'} flex items-center justify-between`}>
            <span>Log Keuangan: {formatRupiah(totalRevenueLostBook)}</span>
            <button onClick={() => onNavigate('beli')} className="text-rose-600 dark:text-rose-400 hover:underline flex items-center font-bold">
              Detail <ArrowRight size={10} className="ml-0.5" />
            </button>
          </p>
        </motion.div>
      </div>

      {/* Main Content Area - Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Interactive Warehouse stock control (Alert Stok Menipis) */}
        <div className="lg:col-span-2 space-y-6">
          <div className={`${cardStyle} h-full`} id="warehouse-alert-box">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className={`${
                  isMinecraft 
                    ? 'font-pixel text-3xl text-white' 
                    : theme === 'modern-light'
                      ? 'text-black font-black text-lg'
                      : 'text-lg font-bold text-slate-900 dark:text-white'
                }`}>
                  {isMinecraft ? "MANAJEMEN STOK GUDANG" : "Audit Stok & Alert Gudang"}
                </h3>
                <p className={`${isMinecraft ? 'font-mono text-xs text-gray-400' : 'text-sm text-slate-500 dark:text-slate-400'}`}>
                  Sinyal warna status hijau (aman) & merah (tidak aman/menipis). Klik untuk rincian stok & edit cepat.
                </p>
              </div>

              {/* Status Filters */}
              <div className="flex gap-1.5">
                <button
                  onClick={() => setSelectedStockStatus('all')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                    selectedStockStatus === 'all'
                      ? isMinecraft ? 'bg-[#e4a115] text-[#1c1c1c]' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white'
                      : isMinecraft ? 'bg-[#1c120c] text-slate-400' : 'bg-slate-100 dark:bg-slate-800/40 text-slate-500'
                  }`}
                >
                  Semua ({kitabList.length})
                </button>
                <button
                  onClick={() => setSelectedStockStatus('safe')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 ${
                    selectedStockStatus === 'safe'
                      ? 'bg-emerald-600 text-white'
                      : isMinecraft ? 'bg-[#1c120c] text-slate-400' : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  Aman ({safeStockKitabs.length})
                </button>
                <button
                  onClick={() => setSelectedStockStatus('low')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 ${
                    selectedStockStatus === 'low'
                      ? 'bg-rose-600 text-white'
                      : isMinecraft ? 'bg-[#1c120c] text-slate-400' : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  Menipis ({lowStockKitabs.length})
                </button>
              </div>
            </div>

            {/* Search Stock Input */}
            <div className="relative mb-4">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                <Search size={16} />
              </div>
              <input
                type="text"
                placeholder="Cari nama kitab atau mata pelajaran..."
                value={stockSearchQuery}
                onChange={(e) => setStockSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 text-sm border focus:outline-none transition-colors ${
                  isMinecraft
                    ? "bg-[#1c120c] border-[#4e3527] text-white font-mono placeholder:text-slate-600 focus:border-[#e4a115]"
                    : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                }`}
              />
            </div>

            {/* Stock Checklist Container */}
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredStockKitabs.length === 0 ? (
                <div className="text-center py-10">
                  <HelpCircle className="mx-auto text-slate-400 mb-2" size={36} />
                  <p className={`text-sm ${isMinecraft ? 'font-mono' : 'text-slate-500 dark:text-slate-400'}`}>
                    Tidak ada kitab yang cocok dengan filter stok saat ini.
                  </p>
                </div>
              ) : (
                filteredStockKitabs.map(k => {
                  const isLow = k.stock <= k.minStock;
                  return (
                    <div
                      key={k.id}
                      onClick={() => setSelectedKitabDetail(k)}
                      className={`p-3 transition-all cursor-pointer flex items-center justify-between border ${
                        isMinecraft
                          ? "bg-[#332215] border-[#1a100a] hover:bg-[#3d2a1b]"
                          : "bg-slate-50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-800/80 hover:bg-slate-100/50 dark:hover:bg-slate-800/60 rounded-xl"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Custom visual mini cover */}
                        <div className={`w-8 h-10 bg-gradient-to-br ${k.imageColor} rounded flex flex-col justify-between p-1 text-[7px] text-white font-bold shadow-sm`}>
                          <span className="truncate">{k.title[0]}</span>
                          <span className="text-[5px] opacity-75">{k.size}</span>
                        </div>
                        <div>
                          <h4 className={`text-sm font-semibold leading-tight ${isMinecraft ? 'font-pixel text-lg text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                            {k.title}
                          </h4>
                          <span className={`text-[11px] ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-400'}`}>
                            {k.subject} • {k.level} (Smt {k.semester})
                          </span>
                        </div>
                      </div>

                      {/* Stock Status Indicator Pill */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className={`text-xs font-mono font-bold block ${isMinecraft ? 'text-[#f4ecd8]' : 'text-slate-700 dark:text-slate-300'}`}>
                            {k.stock} / <span className="text-slate-400">{k.minStock} min</span>
                          </span>
                          <span className="text-[10px] text-slate-400 block">Stok Terkini</span>
                        </div>

                        {/* Interactive Indicator Light */}
                        <span 
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${
                            isLow 
                              ? 'bg-rose-500 text-white animate-pulse' 
                              : 'bg-emerald-500 text-white'
                          }`}
                          title={isLow ? "Stok kritis! Segera order." : "Stok aman."}
                        >
                          {isLow ? "!" : "✓"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Subject Mapel Dashboard & Statistics summary */}
        <div className="space-y-6">
          <div className={cardStyle}>
            <h3 className={`${
              isMinecraft 
                ? 'font-pixel text-3xl text-white' 
                : theme === 'modern-light'
                  ? 'text-black font-black text-lg'
                  : 'text-lg font-bold text-slate-900 dark:text-white'
            } mb-4 pb-2 border-b border-slate-100 dark:border-slate-800`}>
              {isMinecraft ? "SEBARAN MAPEL" : "Dashboard Sebaran Mapel"}
            </h3>
            <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500'} mb-4`}>
              Pembagian kitab berdasarkan kelompok disiplin ilmu pesantren / kurikulum madrasah.
            </p>

            <div className="space-y-3.5">
              {Object.entries(subjectDistributionMap).map(([subject, count]) => {
                const totalInSubject = count;
                const percentage = Math.round((totalInSubject / totalKitab) * 100);
                
                // Assign matching colors for visual representation
                let colorClass = "bg-emerald-500";
                if (subject === "Fiqih") colorClass = "bg-emerald-600";
                else if (subject === "Nahwu") colorClass = "bg-blue-500";
                else if (subject === "Shorof") colorClass = "bg-amber-500";
                else if (subject === "Tauhid") colorClass = "bg-purple-500";
                else if (subject === "Akhlaq") colorClass = "bg-rose-500";
                else if (subject === "Hadits") colorClass = "bg-orange-500";
                else if (subject === "Tafsir") colorClass = "bg-teal-500";

                return (
                  <div key={subject} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className={`${isMinecraft ? 'font-mono text-[#f4ecd8]' : 'text-slate-700 dark:text-slate-300'}`}>
                        {subject}
                      </span>
                      <span className="text-slate-400 font-mono">
                        {totalInSubject} Kitab ({percentage}%)
                      </span>
                    </div>
                    {/* Progress Bar indicator */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${colorClass} rounded-full`} style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`mt-5 p-3 rounded-xl border text-xs leading-relaxed ${
              isMinecraft 
                ? "bg-[#332215] border-[#1a100a] text-gray-300 font-mono"
                : "bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
            }`}>
              💡 <strong>Info Kurikulum:</strong> Tim pengajar menyarankan pengecekan fisik lemari gudang setiap awal semester ganjil guna mengantisipasi keterlambatan cetak penerbit lokal.
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: STOCK DETAILED AUDIT / ADJUSTMENT DIALOG */}
      {selectedKitabDetail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className={`w-full max-w-md overflow-hidden ${
              isMinecraft
                ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] p-6 rounded-none minecraft-border"
                : "bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-2xl"
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <span className={`px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded ${
                selectedKitabDetail.stock <= selectedKitabDetail.minStock
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
              }`}>
                {selectedKitabDetail.stock <= selectedKitabDetail.minStock ? 'STOK TIPIS' : 'STOK AMAN'}
              </span>
              <button
                onClick={() => setSelectedKitabDetail(null)}
                className={`text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold ${isMinecraft ? 'font-pixel text-2xl' : ''}`}
              >
                ✕
              </button>
            </div>

            {/* Book Details */}
            <div className="flex items-start gap-4 mb-5">
              <div className={`w-14 h-20 bg-gradient-to-br ${selectedKitabDetail.imageColor} rounded-lg flex flex-col justify-between p-2 text-xs text-white font-bold shadow-md shrink-0`}>
                <span className="leading-tight">{selectedKitabDetail.title[0]}</span>
                <span className="text-[8px] opacity-75">{selectedKitabDetail.size}</span>
              </div>
              <div>
                <h3 className={`text-lg font-bold leading-tight ${isMinecraft ? 'font-pixel text-2xl text-white' : 'text-slate-900 dark:text-white'}`}>
                  {selectedKitabDetail.title}
                </h3>
                <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-400'} mt-1`}>
                  Penerbit: {selectedKitabDetail.publisher}
                </p>
                <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-400'}`}>
                  Mata Pelajaran: {selectedKitabDetail.subject}
                </p>
                <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-400'}`}>
                  Spesifikasi: {selectedKitabDetail.pages} Halaman • {selectedKitabDetail.size}
                </p>
              </div>
            </div>

            {/* Stock Control Adjustment */}
            <div className={`p-4 rounded-xl mb-5 ${
              isMinecraft ? "bg-[#1c120c] border-2 border-[#4e3527]" : "bg-slate-50 dark:bg-slate-800/40"
            }`}>
              <div className="flex justify-between items-center mb-3">
                <span className={`text-xs font-semibold ${isMinecraft ? 'font-mono text-[#f4ecd8]' : 'text-slate-600 dark:text-slate-300'}`}>
                  Stok Gudang Sekarang
                </span>
                <span className="text-xl font-mono font-bold dark:text-white">
                  {selectedKitabDetail.stock} <span className="text-xs font-normal text-slate-400">buku</span>
                </span>
              </div>

              {/* Slider for precision */}
              <input
                type="range"
                min="0"
                max="200"
                value={selectedKitabDetail.stock}
                onChange={(e) => handleQuickRestock(selectedKitabDetail.id, parseInt(e.target.value) - selectedKitabDetail.stock)}
                className="w-full accent-emerald-600 mb-4 cursor-pointer"
              />

              {/* Fast Buttons */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => handleQuickRestock(selectedKitabDetail.id, -5)}
                  className={`py-1.5 text-xs font-bold rounded flex items-center justify-center gap-0.5 ${
                    isMinecraft 
                      ? "bg-[#4a1a12] hover:bg-[#5f2117] text-white font-pixel" 
                      : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40"
                  }`}
                >
                  <Minus size={10} /> 5
                </button>
                <button
                  onClick={() => handleQuickRestock(selectedKitabDetail.id, -1)}
                  className={`py-1.5 text-xs font-bold rounded flex items-center justify-center gap-0.5 ${
                    isMinecraft 
                      ? "bg-[#4a1a12] hover:bg-[#5f2117] text-white font-pixel" 
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                  }`}
                >
                  <Minus size={10} /> 1
                </button>
                <button
                  onClick={() => handleQuickRestock(selectedKitabDetail.id, 1)}
                  className={`py-1.5 text-xs font-bold rounded flex items-center justify-center gap-0.5 ${
                    isMinecraft 
                      ? "bg-[#335317] hover:bg-[#436e1f] text-white font-pixel" 
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                  }`}
                >
                  <Plus size={10} /> 1
                </button>
                <button
                  onClick={() => handleQuickRestock(selectedKitabDetail.id, 10)}
                  className={`py-1.5 text-xs font-bold rounded flex items-center justify-center gap-0.5 ${
                    isMinecraft 
                      ? "bg-[#335317] hover:bg-[#436e1f] text-white font-pixel" 
                      : "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-950/40"
                  }`}
                >
                  <Plus size={10} /> 10
                </button>
              </div>
            </div>

            {/* Quick Actions Footer */}
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedKitabDetail(null)}
                className={`w-full py-2.5 text-xs font-bold ${
                  isMinecraft
                    ? "bg-[#4e3527] hover:bg-[#604231] text-[#f4ecd8] border-b-4 border-[#312118]"
                    : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl"
                } transition-colors`}
              >
                Selesai
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
