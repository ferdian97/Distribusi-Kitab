import React, { useState } from 'react';
import { Santri, ThemeType } from '../types';
import { Search, Filter, Users, Eye, ShoppingBag, GraduationCap, Calendar, UserCheck } from 'lucide-react';

interface StudentDirectoryModuleProps {
  santriList: Santri[];
  theme: ThemeType;
  onNavigateToStudent: (santriId: string, targetTab: 'kartu-santri' | 'beli') => void;
}

export default function StudentDirectoryModule({
  santriList,
  theme,
  onNavigateToStudent
}: StudentDirectoryModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [programFilter, setProgramFilter] = useState('');

  const isMinecraft = theme === 'minecraft';

  // Get unique lists for filters
  const classes = Array.from(new Set(santriList.map(s => s.class))).sort((a, b) => 
    a.localeCompare(b, undefined, { numeric: true })
  );
  
  const years = Array.from(new Set(santriList.map(s => s.yearOfEntry))).sort((a, b) => 
    b.localeCompare(a)
  );

  const programs = Array.from(new Set(santriList.map(s => s.program || 'Reguler'))).sort();

  // Filter students
  const filteredSantri = santriList.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        s.nis.includes(searchTerm) ||
                        s.class.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchClass = classFilter ? s.class === classFilter : true;
    const matchYear = yearFilter ? s.yearOfEntry === yearFilter : true;
    const matchGender = genderFilter ? s.gender === genderFilter : true;
    const matchProgram = programFilter ? (s.program || 'Reguler') === programFilter : true;

    return matchSearch && matchClass && matchYear && matchGender && matchProgram;
  });

  // Calculate stats for display
  const totalStudents = filteredSantri.length;
  const maleCount = filteredSantri.filter(s => s.gender === 'L').length;
  const femaleCount = filteredSantri.filter(s => s.gender === 'P').length;

  // CSS Styles depending on theme
  const cardBg = isMinecraft
    ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] p-4 rounded-none minecraft-border shadow"
    : theme === 'modern-dark'
      ? "bg-slate-900/60 backdrop-blur-md border border-slate-800 p-5 rounded-2xl shadow-lg hover:border-slate-700 transition-all duration-300"
      : "bg-white border border-slate-100 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300";

  const containerBg = isMinecraft
    ? "bg-[#3c2a1a] p-5 minecraft-border border-4 border-[#140a05]"
    : theme === 'modern-dark'
      ? "bg-slate-900/40 backdrop-blur-md border border-slate-800/80 p-6 rounded-3xl"
      : "bg-white border border-slate-100/80 p-6 rounded-3xl shadow-sm";

  const titleStyle = isMinecraft
    ? "font-pixel text-[#e4a115] text-2xl"
    : theme === 'modern-light'
      ? "text-2xl font-black text-black tracking-tight"
      : "text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight";

  const labelStyle = `block text-xs font-semibold mb-1 ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'}`;

  const selectStyle = `w-full px-3 py-2 text-xs border focus:outline-none transition-all ${
    isMinecraft
      ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
  }`;

  const inputStyle = `w-full px-3 py-2 text-xs border focus:outline-none transition-all ${
    isMinecraft
      ? "bg-[#1c120c] border-[#4e3527] text-white font-mono placeholder:text-slate-600"
      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
  }`;

  return (
    <div className="space-y-6">
      {/* Directory Main Container */}
      <div className={containerBg}>
        {/* Header and statistics */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className={`${titleStyle} flex items-center gap-2.5`}>
              <Users className="text-emerald-500" size={24} />
              MENU KHUSUS: PILIHAN SANTRI
            </h2>
            <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'} mt-1`}>
              Akses cepat pencarian santri, kelas, dan tahun untuk mengecek kelayakan kartu atau membeli kitab baru.
            </p>
          </div>

          {/* Quick Mini Stats */}
          <div className="flex items-center gap-3">
            <div className={`px-3 py-2 rounded-xl text-center ${isMinecraft ? 'bg-[#1c120c] text-[#e4a115]' : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800'}`}>
              <span className="block text-[9px] uppercase font-bold text-slate-400">Total</span>
              <span className="text-xs font-extrabold">{totalStudents} Santri</span>
            </div>
            <div className={`px-3 py-2 rounded-xl text-center ${isMinecraft ? 'bg-[#1c120c] text-blue-400' : 'bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100/50 dark:border-blue-900/30'}`}>
              <span className="block text-[9px] uppercase font-bold text-blue-400">Bani (L)</span>
              <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">{maleCount}</span>
            </div>
            <div className={`px-3 py-2 rounded-xl text-center ${isMinecraft ? 'bg-[#1c120c] text-pink-400' : 'bg-pink-50/50 dark:bg-pink-950/10 border border-pink-100/50 dark:border-pink-900/30'}`}>
              <span className="block text-[9px] uppercase font-bold text-pink-400">Banat (P)</span>
              <span className="text-xs font-extrabold text-pink-600 dark:text-pink-400">{femaleCount}</span>
            </div>
          </div>
        </div>

        {/* Search & Filters Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
          {/* Searching */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label className={labelStyle}>Cari Nama / Kelas</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ketik nama santri..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={inputStyle}
              />
              <Search className="absolute right-3 top-2.5 text-slate-400" size={14} />
            </div>
          </div>

          {/* Class Filter */}
          <div>
            <label className={labelStyle}>Filter Kelas</label>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className={selectStyle}
            >
              <option value="">Semua Kelas</option>
              {classes.map(c => (
                <option key={c} value={c}>Kelas {c}</option>
              ))}
            </select>
          </div>

          {/* Year Filter */}
          <div>
            <label className={labelStyle}>Tahun Masuk</label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className={selectStyle}
            >
              <option value="">Semua Tahun</option>
              {years.map(y => (
                <option key={y} value={y}>Tahun {y}</option>
              ))}
            </select>
          </div>

          {/* Gender Filter */}
          <div>
            <label className={labelStyle}>Gender / Jenis Kelamin</label>
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className={selectStyle}
            >
              <option value="">Semua Gender</option>
              <option value="L">Bani (Laki-laki)</option>
              <option value="P">Banat (Perempuan)</option>
            </select>
          </div>

          {/* Program Filter */}
          <div>
            <label className={labelStyle}>Program Pendidikan</label>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className={selectStyle}
            >
              <option value="">Semua Program</option>
              {programs.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Main List Display */}
        {filteredSantri.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 text-sm">Tidak ada data santri yang cocok dengan kriteria pencarian.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {filteredSantri.map(s => (
              <div key={s.id} className={cardBg}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className={`text-sm font-extrabold ${isMinecraft ? 'font-mono text-[#e4a115]' : 'text-slate-900 dark:text-white hover:text-emerald-500'} line-clamp-1`}>
                      {s.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {s.id.toUpperCase()}</p>
                  </div>
                  
                  {/* Gender badge */}
                  <span className={`px-1.5 py-0.5 text-[9px] font-extrabold rounded-md uppercase ${
                    s.gender === 'L' 
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400' 
                      : 'bg-pink-50 text-pink-600 dark:bg-pink-950/30 dark:text-pink-400'
                  }`}>
                    {s.gender === 'L' ? 'Bani' : 'Banat'}
                  </span>
                </div>

                {/* Details layout: Class, Year, Program */}
                <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-xl mb-4 text-[11px]">
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[9px] uppercase font-semibold">Kelas</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <GraduationCap size={11} className="text-emerald-500" />
                      Kelas {s.class}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[9px] uppercase font-semibold">Tahun Masuk</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Calendar size={11} className="text-emerald-500" />
                      {s.yearOfEntry}
                    </span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-1 space-y-0.5">
                    <span className="text-slate-400 block text-[9px] uppercase font-semibold">Program Kurikulum</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <UserCheck size={11} />
                      {s.program || 'Reguler'}
                    </span>
                  </div>
                </div>

                {/* Actions quick shortcuts */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onNavigateToStudent(s.id, 'kartu-santri')}
                    className={`flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                      isMinecraft
                        ? "bg-[#5c8e32] text-white hover:bg-[#497128]"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 dark:text-emerald-400"
                    }`}
                  >
                    <Eye size={12} />
                    <span>Kartu Kitab</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateToStudent(s.id, 'beli')}
                    className={`flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                      isMinecraft
                        ? "bg-[#d17028] text-white hover:bg-[#b05a1d]"
                        : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 dark:text-indigo-400"
                    }`}
                  >
                    <ShoppingBag size={12} />
                    <span>Beli Kitab</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
