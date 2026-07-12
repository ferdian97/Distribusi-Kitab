import React, { useState } from 'react';
import { Kitab, ThemeType } from '../types';
import { SUBJECTS_LIST, CLASSES_LIST } from '../mockData';
import { Plus, Minus, Search, PackageOpen, HelpCircle, Archive, ShieldCheck, ShoppingCart, AlertCircle, Sparkles } from 'lucide-react';
import { formatRupiah, getDirectImageUrl } from '../utils';

interface StockControlModuleProps {
  kitabList: Kitab[];
  onUpdateKitabStock: (bookId: string, newStock: number) => void;
  onAddKitab: (newKitab: Kitab) => void;
  theme: ThemeType;
}

export default function StockControlModule({
  kitabList,
  onUpdateKitabStock,
  onAddKitab,
  theme
}: StockControlModuleProps) {
  // Filter variables
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'safe' | 'low'>('all');
  
  // Add new book form state
  const [title, setTitle] = useState('');
  const [publisher, setPublisher] = useState('');
  const [pages, setPages] = useState(100);
  const [size, setSize] = useState('A5');
  const [subject, setSubject] = useState('Fiqih');
  const [level, setLevel] = useState('Kelas 7');
  const [semester, setSemester] = useState<1 | 2>(1);
  const [initialStock, setInitialStock] = useState(50);
  const [minStock, setMinStock] = useState(10);
  const [price, setPrice] = useState(30000);
  const [showAddForm, setShowAddForm] = useState(false);

  // Selected book for detailed control
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const isMinecraft = theme === 'minecraft';

  // Handle stock adjustments
  const adjustStock = (kitabId: string, amount: number) => {
    const k = kitabList.find(item => item.id === kitabId);
    if (k) {
      onUpdateKitabStock(kitabId, Math.max(0, k.stock + amount));
    }
  };

  // Submit new book form
  const handleAddNewBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !publisher) return;

    // Generate random gradient color for cover
    const colors = [
      'from-emerald-700 to-emerald-950',
      'from-blue-700 to-blue-950',
      'from-purple-700 to-purple-950',
      'from-rose-700 to-rose-950',
      'from-indigo-700 to-indigo-950',
      'from-amber-700 to-amber-950',
      'from-teal-700 to-teal-950',
      'from-slate-700 to-slate-950'
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newKitabObj: Kitab = {
      id: 'k_' + Date.now(),
      title,
      publisher,
      pages,
      size,
      subject,
      level,
      semester,
      imageColor: randomColor,
      stock: initialStock,
      minStock,
      price
    };

    onAddKitab(newKitabObj);

    // Reset Form
    setTitle('');
    setPublisher('');
    setPages(100);
    setInitialStock(50);
    setMinStock(10);
    setPrice(30000);
    setShowAddForm(false);
  };

  // Filter book items
  const filteredKitabs = kitabList.filter(k => {
    const matchesSearch = k.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          k.publisher.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          k.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const isLow = k.stock <= k.minStock;
    if (statusFilter === 'low') return matchesSearch && isLow;
    if (statusFilter === 'safe') return matchesSearch && !isLow;
    return matchesSearch;
  });

  const lowStockCount = kitabList.filter(k => k.stock <= k.minStock).length;
  const safeStockCount = kitabList.length - lowStockCount;

  // Selected book details
  const activeDetailBook = kitabList.find(k => k.id === selectedBookId);

  // Theme-specific styles
  const cardStyle = isMinecraft
    ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] p-5 rounded-none minecraft-border shadow"
    : theme === 'modern-dark'
      ? "bg-slate-900/90 border border-slate-800 text-white p-5 rounded-2xl shadow-xl backdrop-blur-sm"
      : "bg-white border border-slate-100 text-slate-800 p-5 rounded-2xl shadow-sm";

  const buttonPrimary = isMinecraft
    ? "bg-[#5c8e32] hover:bg-[#4d7727] text-white border-b-4 border-[#335317] font-pixel text-xs py-2 px-4 uppercase tracking-wider cursor-pointer"
    : "bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2 px-4 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm";

  return (
    <div className="space-y-6">
      
      {/* Stock metrics dashboard summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className={`${
            isMinecraft 
              ? 'font-pixel text-4xl text-[#e4a115]' 
              : theme === 'modern-light'
                ? 'text-xl font-black tracking-tight text-black'
                : 'text-xl font-bold tracking-tight text-slate-900 dark:text-white'
          }`}>
            {isMinecraft ? "MANAJEMEN GUDANG KITAB" : "Stok Kontrol & Manajemen Gudang"}
          </h2>
          <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'} mt-1`}>
            Pantau ketersediaan buku di gudang sekolah, sesuaikan persediaan fisik, dan catat pengadaan kitab baru.
          </p>
        </div>

        {/* Add New Kitab Trigger Button */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={buttonPrimary}
        >
          <Sparkles size={13} />
          {showAddForm ? 'Tutup Form' : 'Daftarkan Kitab Baru'}
        </button>
      </div>

      {/* RENDER FORM TO ADD BOOK IF ACTIVE */}
      {showAddForm && (
        <div className={`${cardStyle} max-w-3xl mx-auto border-2 border-emerald-500`}>
          <h3 className={`text-base font-bold mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 ${isMinecraft ? 'font-pixel text-2xl text-white' : 'dark:text-white'}`}>
            ✨ Formulir Pendaftaran Kitab Baru ke Kurikulum
          </h3>

          <form onSubmit={handleAddNewBookSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Judul Kitab / Buku</label>
              <input
                type="text"
                required
                placeholder="E.g. Fathul Mu'in"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Penerbit</label>
              <input
                type="text"
                required
                placeholder="E.g. Darul Minhaj"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Mata Pelajaran</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              >
                {SUBJECTS_LIST.map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Jenjang Tingkat</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              >
                <option value="Kelas 7">Kelas 7</option>
                <option value="Kelas 8">Kelas 8</option>
                <option value="Kelas 9">Kelas 9</option>
                <option value="Kelas 10">Kelas 10</option>
                <option value="Kelas 11">Kelas 11</option>
                <option value="Kelas 12">Kelas 12</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(parseInt(e.target.value) as 1 | 2)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              >
                <option value="1">Semester Ganjil (1)</option>
                <option value="2">Semester Genap (2)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Jumlah Halaman</label>
              <input
                type="number"
                min="10"
                value={pages}
                onChange={(e) => setPages(parseInt(e.target.value) || 100)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white font-mono" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Ukuran Buku</label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              >
                <option value="A5">A5 (Sedang)</option>
                <option value="B5">B5 (Tanggung)</option>
                <option value="A4">A4 (Besar)</option>
                <option value="Saku">Saku (Kecil)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Harga Ganti Rugi (Rp)</label>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white font-mono" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Stok Awal Gudang</label>
              <input
                type="number"
                min="0"
                value={initialStock}
                onChange={(e) => setInitialStock(parseInt(e.target.value) || 0)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white font-mono" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Ambang Batas Minimum</label>
              <input
                type="number"
                min="1"
                value={minStock}
                onChange={(e) => setMinStock(parseInt(e.target.value) || 10)}
                className={`w-full px-3 py-2 text-xs border focus:outline-none ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527] text-white font-mono" : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            <div className="md:col-span-3 flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className={`px-4 py-2 text-xs font-bold rounded-xl ${
                  isMinecraft ? "bg-[#4a3b32] text-[#f4ecd8]" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                Batalkan
              </button>
              <button
                type="submit"
                className={`px-4 py-2 text-xs font-bold rounded-xl text-white ${
                  isMinecraft ? "bg-[#5c8e32] border-b-2 border-[#335317]" : "bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                }`}
              >
                Daftarkan Kitab
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STOK CONTROL GRID DISPLAY */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* Warehouse inventory table (Full width) */}
        <div className="space-y-4">
          <div className={cardStyle}>
            
            {/* Header filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className={`text-base font-bold ${
                isMinecraft 
                  ? 'font-pixel text-2xl text-white' 
                  : theme === 'modern-light'
                    ? 'text-black font-black'
                    : 'dark:text-white'
              }`}>
                📦 Inventaris Fisik Gudang
              </h3>

              <div className="flex gap-1">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-md ${
                    statusFilter === 'all'
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white'
                      : isMinecraft ? 'bg-[#1c120c] text-slate-400' : 'bg-slate-100 dark:bg-slate-800/40 text-slate-500'
                  }`}
                >
                  Semua ({kitabList.length})
                </button>
                <button
                  onClick={() => setStatusFilter('safe')}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-md ${
                    statusFilter === 'safe'
                      ? 'bg-emerald-600 text-white'
                      : isMinecraft ? 'bg-[#1c120c] text-slate-400' : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  Aman ({safeStockCount})
                </button>
                <button
                  onClick={() => setStatusFilter('low')}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-md ${
                    statusFilter === 'low'
                      ? 'bg-rose-600 text-white'
                      : isMinecraft ? 'bg-[#1c120c] text-slate-400' : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  Menipis ({lowStockCount})
                </button>
              </div>
            </div>

            {/* Quick Search */}
            <div className="relative mb-4">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                <Search size={14} />
              </div>
              <input
                type="text"
                placeholder="Cari berdasarkan judul, penerbit, atau subjek..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-3 py-1.5 text-xs border focus:outline-none ${
                  isMinecraft
                    ? "bg-[#1c120c] border-[#4e3527] text-white font-mono placeholder:text-slate-600 focus:border-[#e4a115]"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl"
                }`}
              />
            </div>

            {/* Interactive Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${
                    isMinecraft 
                      ? "border-[#4e3527] text-gray-400 font-pixel text-sm uppercase" 
                      : "border-slate-100 dark:border-slate-800 text-slate-400 font-semibold"
                  }`}>
                    <th className="py-2.5 px-2">Kitab</th>
                    <th className="py-2.5 px-2">Kategori</th>
                    <th className="py-2.5 px-2 text-center">Status</th>
                    <th className="py-2.5 px-2 text-right">Fisik Gudang</th>
                    <th className="py-2.5 px-2 text-center">Sesuaikan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredKitabs.map(k => {
                    const isLow = k.stock <= k.minStock;
                    const isSelected = selectedBookId === k.id;
                    return (
                      <tr 
                        key={k.id} 
                        onClick={() => setSelectedBookId(isSelected ? null : k.id)}
                        className={`transition-colors cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/20 ${
                          isSelected ? 'bg-emerald-500/5 dark:bg-emerald-500/10' : ''
                        }`}
                      >
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2.5">
                            {k.imageUrl ? (
                              <div className="w-8 h-10 rounded overflow-hidden bg-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                                <img src={getDirectImageUrl(k.imageUrl)} alt={k.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                  if (e.currentTarget.parentElement) {
                                    e.currentTarget.parentElement.className = `w-8 h-10 bg-gradient-to-br ${k.imageColor} rounded flex flex-col justify-between p-1 text-[7px] text-white font-bold shrink-0`;
                                    e.currentTarget.parentElement.innerHTML = `<span class="truncate leading-tight">${k.title[0]}</span><span class="text-[5px] opacity-75">${k.size}</span>`;
                                  }
                                }} />
                              </div>
                            ) : (
                              <div className={`w-8 h-10 bg-gradient-to-br ${k.imageColor} rounded flex flex-col justify-between p-1 text-[7px] text-white font-bold shrink-0`}>
                                <span className="truncate leading-tight">{k.title[0]}</span>
                                <span className="text-[5px] opacity-75">{k.size}</span>
                              </div>
                            )}
                            <div>
                              <p className={`font-semibold ${theme === 'modern-light' ? 'text-black font-black' : 'text-slate-800 dark:text-slate-200'}`}>{k.title}</p>
                              <span className="text-[10px] text-slate-400">Penerbit: {k.publisher}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2">
                          <p className="font-semibold dark:text-slate-200">{k.subject}</p>
                          <span className="text-[10px] text-slate-400">{k.level} • Smt {k.semester}</span>
                        </td>
                        <td className="py-3 px-2 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            isLow 
                              ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-800 dark:text-rose-400 animate-pulse' 
                              : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400'
                          }`}>
                            {isLow ? '🔴 Menipis' : '🟢 Aman'}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <p className="font-bold font-mono text-slate-800 dark:text-slate-100">{k.stock} exp</p>
                          <span className="text-[9px] text-slate-400">min: {k.minStock} exp</span>
                        </td>
                        <td className="py-3 px-2 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => adjustStock(k.id, -1)}
                              className={`p-1.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-rose-500 hover:text-white transition-colors`}
                            >
                              <Minus size={11} />
                            </button>
                            <button
                              onClick={() => adjustStock(k.id, 1)}
                              className={`p-1.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500 hover:text-white transition-colors`}
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredKitabs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-slate-400">
                        Tidak ada persediaan buku terdaftar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
