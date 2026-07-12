import React, { useState } from 'react';
import { Kitab, ThemeType } from '../types';
import { SUBJECTS_LIST } from '../mockData';
import { BookOpen, Layers, Award, Tag, DollarSign, Bookmark, ArrowRight, Activity, HelpCircle } from 'lucide-react';
import { formatRupiah } from '../utils';

interface CurriculumModuleProps {
  kitabList: Kitab[];
  theme: ThemeType;
}

export default function CurriculumModule({
  kitabList,
  theme
}: CurriculumModuleProps) {
  const [selectedLevel, setSelectedLevel] = useState<string>('Kelas 7');
  const [selectedSubject, setSelectedSubject] = useState<string>('Fiqih');

  const isMinecraft = theme === 'minecraft';

  // Available grade levels
  const levels = ['Kelas 7', 'Kelas 8', 'Kelas 9'];

  // Books filtered by active grade level
  const levelBooksS1 = kitabList.filter(k => k.level === selectedLevel && k.semester === 1);
  const levelBooksS2 = kitabList.filter(k => k.level === selectedLevel && k.semester === 2);

  // Subject statistics for mapel dashboard
  const subjectStats = SUBJECTS_LIST.map(subject => {
    const books = kitabList.filter(k => k.subject === subject);
    const totalPages = books.reduce((sum, b) => sum + b.pages, 0);
    const avgPages = books.length > 0 ? Math.round(totalPages / books.length) : 0;
    return {
      name: subject,
      count: books.length,
      avgPages,
      books
    };
  });

  const activeSubjectData = subjectStats.find(s => s.name === selectedSubject);

  // Theme-specific classes
  const cardStyle = isMinecraft
    ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] p-5 rounded-none minecraft-border shadow"
    : theme === 'modern-dark'
      ? "bg-slate-900/90 border border-slate-800 text-white p-5 rounded-2xl shadow-xl backdrop-blur-sm"
      : "bg-white border border-slate-100 text-slate-800 p-5 rounded-2xl shadow-sm";

  return (
    <div className="space-y-6">
      {/* Header Summary info */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className={`${
            isMinecraft 
              ? 'font-pixel text-4xl text-[#e4a115]' 
              : theme === 'modern-light'
                ? 'text-xl font-black tracking-tight text-black'
                : 'text-xl font-bold tracking-tight text-slate-900 dark:text-white'
          }`}>
            {isMinecraft ? "KURIKULUM & PROGRESS MAPEL" : "Kurikulum Kitab & Dashboard Mapel"}
          </h2>
          <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'} mt-1`}>
            Susunan kitab rujukan santri per jenjang kelas serta progres keilmuan per mata pelajaran.
          </p>
        </div>
      </div>

      {/* Main Grid: Section 1 (Grade level curriculum matrix) & Section 2 (Subject learning progression) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Jenjang Kurikulum per Tingkat (8 Columns wide) */}
        <div className="lg:col-span-8 space-y-4">
          <div className={cardStyle}>
            
            {/* Level selector tabs */}
            <div className="flex items-center justify-between flex-wrap gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className={`text-base font-bold ${
                isMinecraft 
                  ? 'font-pixel text-2xl text-white' 
                  : theme === 'modern-light' 
                    ? 'text-black font-black' 
                    : 'dark:text-white'
              }`}>
                📖 Matriks Kitab Per Tingkat
              </h3>

              <div className="flex gap-1">
                {levels.map(level => (
                  <button
                    key={level}
                    onClick={() => setSelectedLevel(level)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      selectedLevel === level
                        ? isMinecraft 
                          ? 'bg-[#5c8e32] text-white font-pixel border-b-2 border-[#335317]' 
                          : 'bg-emerald-600 text-white shadow-sm'
                        : isMinecraft
                          ? 'bg-[#1c120c] text-gray-400 font-mono'
                          : 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Semester split Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Semester 1 Books */}
              <div className="space-y-3">
                <div className="p-2.5 bg-blue-50 dark:bg-blue-950/20 border-l-4 border-blue-500 rounded-r-lg">
                  <h4 className={`text-xs font-bold uppercase tracking-wide ${
                    theme === 'modern-light' 
                      ? 'text-black font-black' 
                      : 'text-blue-700 dark:text-blue-400'
                  }`}>
                    Semester Ganjil (I)
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{levelBooksS1.length} Kitab Utama</p>
                </div>

                <div className="space-y-2">
                  {levelBooksS1.map(k => (
                    <div
                      key={k.id}
                      className={`p-3 border rounded-xl flex items-start gap-3 ${
                        isMinecraft
                          ? "bg-[#332215] border-[#1a100a]"
                          : "bg-slate-50/50 dark:bg-slate-800/10 border-slate-100 dark:border-slate-800/60"
                      }`}
                    >
                      {/* Mini colored gradient book representation */}
                      <div className={`w-9 h-12 bg-gradient-to-br ${k.imageColor} rounded flex flex-col justify-between p-1 text-[7px] text-white font-bold shadow-sm shrink-0`}>
                        <span className="truncate leading-tight">{k.title[0]}</span>
                        <span className="text-[5px] opacity-75">{k.size}</span>
                      </div>

                      <div className="space-y-0.5 min-w-0 flex-1">
                        <h5 className={`text-xs font-bold truncate leading-tight ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                          {k.title}
                        </h5>
                        <p className="text-[10px] text-slate-400">Penerbit: {k.publisher}</p>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[9px] font-semibold rounded">
                            {k.subject}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {k.pages} Hlm • {k.size}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {levelBooksS1.length === 0 && (
                    <p className="text-center py-6 text-xs text-slate-400">Belum ada alokasi kitab.</p>
                  )}
                </div>
              </div>

              {/* Semester 2 Books */}
              <div className="space-y-3">
                <div className="p-2.5 bg-orange-50 dark:bg-orange-950/20 border-l-4 border-orange-500 rounded-r-lg">
                  <h4 className={`text-xs font-bold uppercase tracking-wide ${
                    theme === 'modern-light' 
                      ? 'text-black font-black' 
                      : 'text-orange-700 dark:text-orange-400'
                  }`}>
                    Semester Genap (II)
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{levelBooksS2.length} Kitab Utama</p>
                </div>

                <div className="space-y-2">
                  {levelBooksS2.map(k => (
                    <div
                      key={k.id}
                      className={`p-3 border rounded-xl flex items-start gap-3 ${
                        isMinecraft
                          ? "bg-[#332215] border-[#1a100a]"
                          : "bg-slate-50/50 dark:bg-slate-800/10 border-slate-100 dark:border-slate-800/60"
                      }`}
                    >
                      {/* Mini colored gradient book representation */}
                      <div className={`w-9 h-12 bg-gradient-to-br ${k.imageColor} rounded flex flex-col justify-between p-1 text-[7px] text-white font-bold shadow-sm shrink-0`}>
                        <span className="truncate leading-tight">{k.title[0]}</span>
                        <span className="text-[5px] opacity-75">{k.size}</span>
                      </div>

                      <div className="space-y-0.5 min-w-0 flex-1">
                        <h5 className={`text-xs font-bold truncate leading-tight ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                          {k.title}
                        </h5>
                        <p className="text-[10px] text-slate-400">Penerbit: {k.publisher}</p>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[9px] font-semibold rounded">
                            {k.subject}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {k.pages} Hlm • {k.size}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {levelBooksS2.length === 0 && (
                    <p className="text-center py-6 text-xs text-slate-400">Belum ada alokasi kitab.</p>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Dashboard Mapel & Progression (4 Columns wide) */}
        <div className="lg:col-span-4 space-y-4">
          <div className={cardStyle}>
            <h3 className={`text-base font-bold mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 ${
              isMinecraft 
                ? 'font-pixel text-2xl text-white' 
                : theme === 'modern-light'
                  ? 'text-black font-black'
                  : 'dark:text-white'
            }`}>
              🎯 Dashboard Progres Mapel
            </h3>

            {/* Selector list */}
            <div className="grid grid-cols-3 gap-1.5 mb-5">
              {SUBJECTS_LIST.map(sub => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`py-1 px-2 rounded-lg text-[10px] font-bold text-center transition-all ${
                    selectedSubject === sub
                      ? isMinecraft 
                        ? 'bg-[#e4a115] text-[#1c1c1c] font-pixel text-xs' 
                        : 'bg-indigo-600 text-white shadow-sm'
                      : isMinecraft
                        ? 'bg-[#1c120c] text-gray-400 font-mono'
                        : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* Active Subject Roadmap */}
            {activeSubjectData ? (
              <div className="space-y-4">
                {/* Statistics Box */}
                <div className={`p-3 rounded-xl border flex justify-between ${
                  isMinecraft ? "bg-[#1c120c] border-[#4e3527]" : "bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800"
                }`}>
                  <div className="text-center flex-1 border-r border-slate-200 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Total Rujukan</span>
                    <span className="text-lg font-bold dark:text-white">{activeSubjectData.count} Kitab</span>
                  </div>
                  <div className="text-center flex-1">
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Rerata Tebal</span>
                    <span className="text-lg font-bold dark:text-white">{activeSubjectData.avgPages} Hlm</span>
                  </div>
                </div>

                {/* Vertical roadmap checklist */}
                <div className="space-y-3 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-indigo-100 dark:before:bg-indigo-950/40">
                  {activeSubjectData.books.length > 0 ? (
                    activeSubjectData.books.map((b, index) => (
                      <div key={b.id} className="flex gap-3 relative z-10 items-start">
                        {/* Bullet Number Indicator */}
                        <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 font-mono ${
                          isMinecraft 
                            ? 'bg-[#332215] border-[#1a100a] text-white' 
                            : 'bg-white dark:bg-slate-800 border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        }`}>
                          {index + 1}
                        </div>

                        {/* Node Card */}
                        <div className={`flex-1 p-2.5 rounded-lg border text-xs leading-normal ${
                          isMinecraft ? "bg-[#332215] border-[#1a100a]" : "bg-white dark:bg-slate-800/50 border-slate-100 dark:border-slate-800/80"
                        }`}>
                          <div className="flex justify-between items-start gap-1">
                            <span className="font-bold dark:text-white truncate">{b.title}</span>
                            <span className={`text-[9px] px-1 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded shrink-0 font-mono`}>
                              {b.level}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">Smt {b.semester} • {b.pages} Hlm</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6">
                      <HelpCircle size={24} className="mx-auto text-slate-400 mb-1" />
                      <p className="text-xs text-slate-400">Tidak ada kitab rujukan terdaftar untuk mapel ini.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">Silakan pilih mata pelajaran.</p>
            )}

            <div className={`mt-5 p-3 rounded-xl border text-[11px] leading-relaxed ${
              isMinecraft 
                ? "bg-[#332215] text-gray-300 border-[#1a100a] font-mono"
                : "bg-indigo-50/40 dark:bg-indigo-950/10 border-indigo-100/30 dark:border-indigo-900/20 text-indigo-800 dark:text-indigo-300"
            }`}>
              🎓 <strong>Sistem Tarbiyah:</strong> Alur keilmuan dirancang secara berjenjang (tadarruj) dari kitab ringkas (matan) hingga penjelasan luas (syarah).
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
