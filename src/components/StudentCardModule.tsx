import React, { useState } from 'react';
import { Kitab, Santri, BookDistributionState, ThemeType } from '../types';
import { ACADEMIC_YEARS_LIST } from '../mockData';
import { formatDateString, generateWhatsAppLink, getDirectImageUrl } from '../utils';
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  X, 
  Printer, 
  Send, 
  Search, 
  User, 
  UserCheck, 
  Calendar, 
  BookOpen, 
  AlertCircle, 
  Share2,
  Plus,
  Trash2,
  Edit3,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudentCardModuleProps {
  santriList: Santri[];
  kitabList: Kitab[];
  onUpdateDistribution: (santriId: string, academicYear: string, bookId: string, checked: boolean) => void;
  onAddSantri?: (newSantriData: Omit<Santri, 'id' | 'distributions'>) => void;
  onEditSantri?: (updatedSantri: Santri) => void;
  onDeleteSantri?: (santriId: string) => void;
  theme: ThemeType;
  selectedSantriId?: string;
  onSelectSantriId?: (id: string) => void;
}

export default function StudentCardModule({
  santriList,
  kitabList,
  onUpdateDistribution,
  onAddSantri,
  onEditSantri,
  onDeleteSantri,
  theme,
  selectedSantriId: propSelectedSantriId,
  onSelectSantriId
}: StudentCardModuleProps) {
  const [selectedSantriId, setSelectedSantriId] = useState<string>(propSelectedSantriId || santriList[0]?.id || '');

  React.useEffect(() => {
    if (propSelectedSantriId) {
      setSelectedSantriId(propSelectedSantriId);
    }
  }, [propSelectedSantriId]);

  const handleSelectSantri = (id: string) => {
    setSelectedSantriId(id);
    if (onSelectSantriId) {
      onSelectSantriId(id);
    }
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<string>('all');
  const [programFilter, setProgramFilter] = useState<string>('all');

  // Dynamic list of academic years derived from students' distribution data + default list
  const dynamicYearsList = React.useMemo(() => {
    const yearsSet = new Set<string>(ACADEMIC_YEARS_LIST);
    santriList.forEach(s => {
      if (s.distributions) {
        Object.keys(s.distributions).forEach(yr => {
          if (yr && yr.trim()) yearsSet.add(yr.trim());
        });
      }
    });
    return Array.from(yearsSet).sort((a, b) => {
      const yearA = parseInt(a.split('/')[0]) || 0;
      const yearB = parseInt(b.split('/')[0]) || 0;
      return yearA - yearB;
    });
  }, [santriList]);

  const [activeYear, setActiveYear] = useState<string>(() => ACADEMIC_YEARS_LIST[ACADEMIC_YEARS_LIST.length - 1]);
  const [direction, setDirection] = useState(0); // For slide transitions (-1 or 1)
  const [adminName, setAdminName] = useState('Ust. Shodiq');

  // Adjust activeYear if it's not present in the dynamic list
  React.useEffect(() => {
    if (dynamicYearsList.length > 0 && !dynamicYearsList.includes(activeYear)) {
      setActiveYear(dynamicYearsList[dynamicYearsList.length - 1]);
    }
  }, [dynamicYearsList, activeYear]);

  // CRUD Forms Toggles
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [crudError, setCrudError] = useState('');

  // Add Student Fields
  const [addNis, setAddNis] = useState('');
  const [addName, setAddName] = useState('');
  const [addClass, setAddClass] = useState('7-A');
  const [addGender, setAddGender] = useState<'Banin' | 'Banat'>('Banin');
  const [addProgram, setAddProgram] = useState<'Reguler' | "I'dad" | 'Takhosus'>('Reguler');
  const [addYear, setAddYear] = useState('2025');

  // Edit Student Fields
  const [editNis, setEditNis] = useState('');
  const [editName, setEditName] = useState('');
  const [editClass, setEditClass] = useState('');
  const [editGender, setEditGender] = useState<'Banin' | 'Banat'>('Banin');
  const [editProgram, setEditProgram] = useState<'Reguler' | "I'dad" | 'Takhosus'>('Reguler');

  const isMinecraft = theme === 'minecraft';

  // Get current student
  const activeSantri = santriList.find(s => s.id === selectedSantriId) || santriList[0];

  // Search, Gender, and Program filtered students list
  const filteredSantri = santriList.filter(s => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.nis.includes(searchQuery) ||
      s.class.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGender = genderFilter === 'all' || s.gender.toLowerCase() === genderFilter.toLowerCase();
    const matchesProgram = programFilter === 'all' || (s.program && s.program.toLowerCase() === programFilter.toLowerCase());
    
    return matchesSearch && matchesGender && matchesProgram;
  });

  const currentYearIndex = dynamicYearsList.indexOf(activeYear);

  // Slide navigation
  const slideYear = (newDirection: number) => {
    setDirection(newDirection);
    const nextIndex = currentYearIndex + newDirection;
    if (nextIndex >= 0 && nextIndex < dynamicYearsList.length) {
      setActiveYear(dynamicYearsList[nextIndex]);
    }
  };

  // Fetch distribution items for student + academic year
  const studentYearDistributions = activeSantri?.distributions[activeYear] || [];

  // Categorize books into Semester 1 & 2
  const semester1Items = studentYearDistributions.map(dist => {
    const kitab = kitabList.find(k => k.id === dist.bookId);
    return { dist, kitab };
  }).filter(item => item.kitab && item.kitab.semester === 1);

  const semester2Items = studentYearDistributions.map(dist => {
    const kitab = kitabList.find(k => k.id === dist.bookId);
    return { dist, kitab };
  }).filter(item => item.kitab && item.kitab.semester === 2);

  // Trigger print styling (export to PDF) without book cover photos
  const handleExportPDF = () => {
    const printContent = document.getElementById('printable-card-area');
    if (!printContent) return;

    // Create a printable iframe or trigger native print of container
    const originalTitle = document.title;
    document.title = `Kartu_Kitab_Santri_${activeSantri.name.replace(/\s+/g, '_')}_${activeYear.replace('/', '-')}`;
    
    // We toggle a class to print-mode or just open print dialog
    window.print();
    
    document.title = originalTitle;
  };

  // Compile WhatsApp administrative message
  const handleSendWhatsApp = (allData = false) => {
    if (!activeSantri) return;

    let text = `*KARTU STATUS KEPEMILIKAN KITAB*\n`;
    text += `Nama Santri : *${activeSantri.name}*\n`;
    text += `NIS          : ${activeSantri.nis}\n`;
    text += `Kelas        : ${activeSantri.class}\n`;
    text += `-------------------------------------------\n\n`;

    if (allData) {
      // Loop all years
      Object.entries(activeSantri.distributions).forEach(([year, dists]) => {
        text += `📌 *TAHUN AJARAN ${year}*\n`;
        dists.forEach(d => {
          const kitab = kitabList.find(k => k.id === d.bookId);
          if (kitab) {
            const isRec = d.status === 'received';
            const countStr = d.timesReceived > 1 ? ` (${d.timesReceived}x)` : '';
            text += `- [${kitab.subject}] ${kitab.title}${countStr}: ${isRec ? `✅ Diterima (${d.receivedDate})` : '❌ Belum Diterima'}\n`;
          }
        });
        text += `\n`;
      });
    } else {
      // Current slide year only
      text += `📌 *TAHUN AJARAN ${activeYear}*\n`;
      studentYearDistributions.forEach(d => {
        const kitab = kitabList.find(k => k.id === d.bookId);
        if (kitab) {
          const isRec = d.status === 'received';
          const countStr = d.timesReceived > 1 ? ` (${d.timesReceived}x)` : '';
          text += `- [${kitab.subject}] ${kitab.title}${countStr}: ${isRec ? `✅ Diterima (${d.receivedDate})` : '❌ Belum Diterima'}\n`;
        }
      });
    }

    text += `\n_Dilaporkan secara live oleh Tim Distribusi Sekolah pada ${new Date().toLocaleDateString('id-ID')}_`;
    
    // Trigger WA redirect (Admin number as default place)
    const adminWA = '08123456789'; // Default mockup
    const link = generateWhatsAppLink(adminWA, text);
    window.open(link, '_blank');
  };

  // Theme styling definitions
  const cardStyle = isMinecraft
    ? "bg-[#2c1d11] border-4 border-[#140a05] text-[#f4ecd8] p-5 rounded-none minecraft-border relative shadow"
    : theme === 'modern-dark'
      ? "bg-slate-900/90 border border-slate-800 text-white p-5 rounded-2xl shadow-xl backdrop-blur-sm"
      : "bg-white border border-slate-100 text-slate-800 p-5 rounded-2xl shadow-sm";

  const buttonStyle = isMinecraft
    ? "bg-[#4a3b32] hover:bg-[#5c493f] text-[#f4ecd8] px-4 py-2 font-pixel border-b-4 border-[#2d211b] uppercase text-xs"
    : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors";

  const primaryButtonStyle = isMinecraft
    ? "bg-[#5c8e32] hover:bg-[#4d7727] text-white px-4 py-2 font-pixel border-b-4 border-[#335317] uppercase text-xs"
    : "bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-sm";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar: Student Search & Selection */}
      <div className="lg:col-span-1 space-y-4">
        <div className={cardStyle}>
          <h3 className={`text-base font-bold mb-3 ${
            isMinecraft 
              ? 'font-pixel text-2xl text-white' 
              : theme === 'modern-light'
                ? 'text-black font-black'
                : 'dark:text-white'
          }`}>
            {isMinecraft ? "DAFTAR SANTRI" : "Pencarian Santri"}
          </h3>

          {/* Search Input */}
          <div className="relative mb-3">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
              <Search size={14} />
            </div>
            <input
              type="text"
              placeholder="Cari nama/NIS/kelas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-3 py-1.5 text-xs border focus:outline-none ${
                isMinecraft
                  ? "bg-[#1c120c] border-[#4e3527] text-white font-mono placeholder:text-slate-600 focus:border-[#e4a115]"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
              }`}
            />
          </div>

          {/* Gender & Program Filters */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <label className={`block text-[9px] font-bold uppercase mb-1 ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'}`}>Gender</label>
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className={`w-full p-1.5 text-[11px] border focus:outline-none cursor-pointer ${
                  isMinecraft
                    ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-lg"
                }`}
              >
                <option value="all">Semua</option>
                <option value="banin">Banin (L)</option>
                <option value="banat">Banat (P)</option>
              </select>
            </div>
            <div>
              <label className={`block text-[9px] font-bold uppercase mb-1 ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'}`}>Program</label>
              <select
                value={programFilter}
                onChange={(e) => setProgramFilter(e.target.value)}
                className={`w-full p-1.5 text-[11px] border focus:outline-none cursor-pointer ${
                  isMinecraft
                    ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white rounded-lg"
                }`}
              >
                <option value="all">Semua</option>
                <option value="reguler">Reguler</option>
                <option value="i'dad">I'dad</option>
                <option value="takhosus">Takhosus</option>
              </select>
            </div>
          </div>

          {/* Student Database CRUD Trigger Buttons */}
          <div className="grid grid-cols-3 gap-1 mb-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                setShowEditForm(false);
                setCrudError('');
                setAddNis('');
                setAddName('');
              }}
              className="flex items-center justify-center gap-1 py-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 rounded-lg transition-colors cursor-pointer border border-emerald-100/50 dark:border-emerald-900/20"
              title="Tambah santri baru"
            >
              <Plus size={11} />
              <span>Tambah</span>
            </button>
            
            <button
              onClick={() => {
                if (!activeSantri) return;
                setEditNis(activeSantri.nis);
                setEditName(activeSantri.name);
                setEditClass(activeSantri.class);
                setEditGender(activeSantri.gender as 'Banin' | 'Banat');
                setEditProgram((activeSantri.program || 'Reguler') as 'Reguler' | "I'dad" | 'Takhosus');
                setShowEditForm(!showEditForm);
                setShowAddForm(false);
                setCrudError('');
              }}
              className="flex items-center justify-center gap-1 py-1 text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 rounded-lg transition-colors cursor-pointer border border-blue-100/50 dark:border-blue-900/20"
              title="Edit data santri aktif"
            >
              <Edit3 size={11} />
              <span>Edit</span>
            </button>

            <button
              onClick={() => {
                if (!activeSantri) return;
                if (window.confirm(`Apakah Anda yakin ingin menghapus data santri "${activeSantri.name}"?\nSemua histori pengadaan bukunya akan dihapus dari database.`)) {
                  if (onDeleteSantri) {
                    onDeleteSantri(activeSantri.id);
                    handleSelectSantri('');
                  }
                }
              }}
              className="flex items-center justify-center gap-1 py-1 text-[10px] font-bold bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 rounded-lg transition-colors cursor-pointer border border-red-100/50 dark:border-red-900/20"
              title="Hapus santri aktif"
            >
              <Trash2 size={11} />
              <span>Hapus</span>
            </button>
          </div>

          {/* Add Student Form */}
          {showAddForm && (
            <div className="mb-3.5 p-3 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-400">Tambah Santri Baru</span>
                <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={12} />
                </button>
              </div>
              
              <div className="space-y-1.5">
                <input
                  type="text"
                  placeholder="NIS Santri (cth: 12450)"
                  value={addNis}
                  onChange={(e) => setAddNis(e.target.value)}
                  className="w-full px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700"
                />
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  className="w-full px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Kelas (cth: 7-A, X-1)"
                    value={addClass}
                    onChange={(e) => setAddClass(e.target.value)}
                    className="px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700"
                  />
                  <select
                    value={addGender}
                    onChange={(e) => setAddGender(e.target.value as 'Banin' | 'Banat')}
                    className="px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700 cursor-pointer"
                  >
                    <option value="Banin">Banin (L)</option>
                    <option value="Banat">Banat (P)</option>
                  </select>
                </div>
                <select
                  value={addProgram}
                  onChange={(e) => setAddProgram(e.target.value as any)}
                  className="w-full px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700 cursor-pointer"
                >
                  <option value="Reguler">Program: Reguler</option>
                  <option value="I'dad">Program: I'dad</option>
                  <option value="Takhosus">Program: Takhosus</option>
                </select>
              </div>

              {crudError && <p className="text-[9px] text-red-500 font-bold">{crudError}</p>}

              <button
                onClick={() => {
                  if (!addNis || !addName) {
                    setCrudError('NIS dan Nama wajib diisi!');
                    return;
                  }
                  if (onAddSantri) {
                    onAddSantri({
                      nis: addNis,
                      name: addName,
                      class: addClass,
                      gender: addGender,
                      program: addProgram,
                      yearOfEntry: addYear
                    });
                    setShowAddForm(false);
                    setCrudError('');
                  }
                }}
                className="w-full py-1.5 text-xs font-bold bg-emerald-600 text-white rounded hover:bg-emerald-700 cursor-pointer transition-colors"
              >
                Simpan Santri Baru
              </button>
            </div>
          )}

          {/* Edit Student Form */}
          {showEditForm && (
            <div className="mb-3.5 p-3 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-blue-800 dark:text-blue-400">Edit Data Santri</span>
                <button onClick={() => setShowEditForm(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={12} />
                </button>
              </div>
              
              <div className="space-y-1.5">
                <input
                  type="text"
                  placeholder="NIS Santri"
                  value={editNis}
                  onChange={(e) => setEditNis(e.target.value)}
                  className="w-full px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700"
                />
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Kelas (cth: 7-A, X-1)"
                    value={editClass}
                    onChange={(e) => setEditClass(e.target.value)}
                    className="px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700"
                  />
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value as 'Banin' | 'Banat')}
                    className="px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700 cursor-pointer"
                  >
                    <option value="Banin">Banin (L)</option>
                    <option value="Banat">Banat (P)</option>
                  </select>
                </div>
                <select
                  value={editProgram}
                  onChange={(e) => setEditProgram(e.target.value as any)}
                  className="w-full px-2 py-1 text-xs border rounded bg-white dark:bg-slate-800 dark:text-white dark:border-slate-700 cursor-pointer"
                >
                  <option value="Reguler">Program: Reguler</option>
                  <option value="I'dad">Program: I'dad</option>
                  <option value="Takhosus">Program: Takhosus</option>
                </select>
              </div>

              {crudError && <p className="text-[9px] text-red-500 font-bold">{crudError}</p>}

              <button
                onClick={() => {
                  if (!editNis || !editName) {
                    setCrudError('NIS dan Nama wajib diisi!');
                    return;
                  }
                  if (onEditSantri && activeSantri) {
                    onEditSantri({
                      ...activeSantri,
                      nis: editNis,
                      name: editName,
                      class: editClass,
                      gender: editGender,
                      program: editProgram
                    });
                    setShowEditForm(false);
                    setCrudError('');
                  }
                }}
                className="w-full py-1.5 text-xs font-bold bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer transition-colors"
              >
                Simpan Perubahan
              </button>
            </div>
          )}

          {/* Custom Admin input */}
          <div className="mb-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className={`block text-[10px] font-semibold mb-1 ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'}`}>
              Nama Tim Distribusi
            </label>
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              placeholder="Nama Tim Distribusi..."
              className={`w-full px-2.5 py-1 text-xs border focus:outline-none ${
                isMinecraft
                  ? "bg-[#1c120c] border-[#4e3527] text-white font-mono"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 dark:text-white rounded-lg"
              }`}
            />
          </div>

          {/* Student List */}
          <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
            {filteredSantri.map(s => (
              <button
                key={s.id}
                onClick={() => {
                  handleSelectSantri(s.id);
                  // Adjust sliding index dynamically based on user entry
                  const availableYears = Object.keys(s.distributions);
                  const newestYear = availableYears[availableYears.length - 1];
                  if (newestYear) setActiveYear(newestYear);
                }}
                className={`w-full text-left p-2 rounded-lg transition-all text-xs flex items-center justify-between ${
                  selectedSantriId === s.id
                    ? isMinecraft 
                      ? "bg-[#e4a115] text-[#1c1c1c] font-pixel text-sm" 
                      : "bg-emerald-500 text-white font-semibold"
                    : isMinecraft
                      ? "bg-[#332215] text-[#f4ecd8] border border-[#1a100a] hover:bg-[#3d2a1b]"
                      : "bg-slate-50 dark:bg-slate-800/30 dark:text-slate-300 dark:hover:bg-slate-800/60 hover:bg-slate-100"
                }`}
              >
                <div>
                  <p className="truncate font-semibold">{s.name}</p>
                  <p className={`text-[10px] opacity-80 ${selectedSantriId === s.id ? 'text-white' : 'text-slate-400'}`}>
                    NIS: {s.nis}
                  </p>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                  selectedSantriId === s.id
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}>
                  {s.class}
                </span>
              </button>
            ))}
            {filteredSantri.length === 0 && (
              <p className="text-center text-xs text-slate-400 py-6">Tidak ada santri ditemukan.</p>
            )}
          </div>
        </div>
      </div>

      {/* Main Panel: Interactive Sliding Book Card (Kartu Santri) */}
      <div className="lg:col-span-3 space-y-4">
        {activeSantri ? (
          <>
            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full flex items-center gap-1 ${
                  isMinecraft 
                    ? "bg-[#335317] text-[#f4ecd8] font-mono" 
                    : "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                }`}>
                  <UserCheck size={12} />
                  Mode Distribusi Aktif
                </span>
              </div>

              {/* Utility Export Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={handleExportPDF}
                  className={buttonStyle}
                  title="Cetak kartu santri ke PDF / Kertas tanpa foto kitab"
                >
                  <Printer size={13} />
                  PDF
                </button>
                <button
                  onClick={() => handleSendWhatsApp(false)}
                  className={buttonStyle}
                  title="Kirim laporan tahun ini ke WhatsApp Admin"
                >
                  <Send size={13} />
                  rekap tahunan
                </button>
                <button
                  onClick={() => handleSendWhatsApp(true)}
                  className={primaryButtonStyle}
                  title="Kirim laporan lengkap santri ke WhatsApp Admin"
                >
                  <Share2 size={13} />
                  Kirim Semua WA
                </button>
              </div>
            </div>

            {/* SLIDING CARD DISPLAY */}
            <div className={cardStyle} id="printable-card-area">
              {/* Card Header for Printing */}
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className={`${
                      isMinecraft 
                        ? 'font-pixel text-4xl text-white' 
                        : theme === 'modern-light' 
                          ? 'text-xl font-black text-black' 
                          : 'text-xl font-extrabold text-slate-900 dark:text-white'
                    } flex items-center gap-1.5`}>
                      <User className="text-emerald-500" size={24} />
                      KARTU STATUS KITAB SANTRI
                    </h2>
                    <p className={`text-xs ${isMinecraft ? 'font-mono text-gray-400' : 'text-slate-500 dark:text-slate-400'} mt-1`}>
                      Status Kelayakan & Kepemilikan Kitab Santri Berdasarkan Kurikulum Madrasah
                    </p>
                  </div>
                  <div className="text-right font-mono text-[11px] text-slate-400">
                    <p>Live Audit ID: {activeSantri.id.toUpperCase()}</p>
                    <p className="print-only hidden">Tanggal Cetak: {new Date().toLocaleDateString('id-ID')}</p>
                  </div>
                </div>

                {/* Student Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Nama Santri</span>
                    <span className={`text-xs font-bold ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>{activeSantri.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Kelas</span>
                    <span className={`text-xs font-bold ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                      Kelas {activeSantri.class}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Tahun Masuk</span>
                    <span className={`text-xs font-bold ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>{activeSantri.yearOfEntry}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Gender & Program</span>
                    <span className={`text-xs font-bold ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                      {activeSantri.gender} • <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{activeSantri.program || 'Reguler'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* SLIDE CONTROL SECTION (Slick Header Slider) */}
              <div className="no-print flex items-center justify-between mb-6 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200/40 dark:border-slate-800">
                <button
                  onClick={() => slideYear(-1)}
                  disabled={currentYearIndex === 0}
                  className={`p-1.5 rounded-lg transition-colors ${
                    currentYearIndex === 0
                      ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="text-center select-none">
                  <span className={`text-sm font-extrabold ${
                    isMinecraft 
                      ? 'font-pixel text-xl text-[#e4a115]' 
                      : theme === 'modern-light'
                        ? 'text-black font-black'
                        : 'text-emerald-600 dark:text-emerald-400'
                  }`}>
                    Tahun Ajaran {activeYear}
                  </span>
                </div>

                <button
                  onClick={() => slideYear(1)}
                  disabled={currentYearIndex === dynamicYearsList.length - 1}
                  className={`p-1.5 rounded-lg transition-colors ${
                    currentYearIndex === dynamicYearsList.length - 1
                      ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* SLIDE TRANSITION AREA */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeYear}
                  initial={{ x: direction * 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -direction * 50, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Empty State for Year */}
                  {studentYearDistributions.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                      <AlertCircle className="mx-auto text-slate-400 mb-2" size={32} />
                      <p className="text-sm text-slate-500">Santri belum memiliki alokasi kurikulum kitab pada tahun ajaran ini.</p>
                      <p className="text-xs text-slate-400 mt-1">Gunakan tab kurikulum untuk mendaftarkan jenjang kitab.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Semester 1 Panel */}
                      <div className="space-y-3 print-card-break">
                        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className={`w-2.5 h-2.5 rounded-full bg-blue-500`} />
                          <h4 className={`text-sm font-bold uppercase tracking-wide ${
                            isMinecraft 
                              ? 'font-pixel text-xl' 
                              : theme === 'modern-light'
                                ? 'text-black font-black'
                                : 'text-slate-800 dark:text-slate-200'
                          }`}>
                            Semester Ganjil (I)
                          </h4>
                        </div>

                        <div className="space-y-2">
                          {semester1Items.map(({ dist, kitab }) => {
                            if (!kitab) return null;
                            const isReceived = dist.status === 'received';
                            return (
                              <div
                                key={kitab.id}
                                className={`p-3 border rounded-xl flex items-center justify-between gap-4 transition-all ${
                                  isReceived
                                    ? isMinecraft
                                      ? 'bg-[#1c2c10] border-[#335317]'
                                      : 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-950/40'
                                    : isMinecraft
                                      ? 'bg-[#2b1b11] border-[#3c2a1e]'
                                      : 'bg-slate-50/60 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800/80'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  {/* Cover - Hidden on Print depending on rule */}
                                  {kitab.imageUrl ? (
                                    <div className="print-no-photo w-9 h-12 rounded shadow-sm overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                                      <img src={getDirectImageUrl(kitab.imageUrl)} alt={kitab.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                                        if (e.currentTarget.parentElement) {
                                          e.currentTarget.parentElement.className = `print-no-photo w-9 h-12 bg-gradient-to-br ${kitab.imageColor} rounded flex flex-col justify-between p-1.5 text-[8px] text-white font-bold shadow-sm shrink-0`;
                                          e.currentTarget.parentElement.innerHTML = `<span class="leading-tight truncate">${kitab.title[0]}</span><span class="text-[6px] opacity-75">${kitab.size}</span>`;
                                        }
                                      }} />
                                    </div>
                                  ) : (
                                    <div className={`print-no-photo w-9 h-12 bg-gradient-to-br ${kitab.imageColor} rounded flex flex-col justify-between p-1.5 text-[8px] text-white font-bold shadow-sm shrink-0`}>
                                      <span className="leading-tight truncate">{kitab.title[0]}</span>
                                      <span className="text-[6px] opacity-75">{kitab.size}</span>
                                    </div>
                                  )}

                                  <div>
                                    <h5 className={`text-xs font-bold leading-tight ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                                      {kitab.title}
                                    </h5>
                                    <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                                      {kitab.publisher} • {kitab.pages} Hlm • {kitab.size}
                                    </p>
                                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                      Mapel: {kitab.subject}
                                    </p>
                                    {isReceived && (
                                      <p className="text-[9px] text-slate-400 font-mono mt-1">
                                        Diterima: {formatDateString(dist.receivedDate || '')} ({dist.checkedBy})
                                      </p>
                                    )}
                                    {dist.timesReceived > 1 && (
                                      <span className="inline-block mt-1 px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-400 text-[9px] font-bold rounded-md">
                                        Kepemilikan: {dist.timesReceived}x (Beli Baru)
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Checklist Switch - Distribution interaction */}
                                <div className="no-print">
                                  <button
                                    onClick={() => onUpdateDistribution(activeSantri.id, activeYear, kitab.id, !isReceived)}
                                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                                      isReceived
                                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 hover:border-emerald-500 hover:text-emerald-500'
                                    }`}
                                  >
                                    <Check size={16} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                          {semester1Items.length === 0 && (
                            <p className="text-center py-4 text-xs text-slate-400">Tidak ada kitab di semester ini.</p>
                          )}
                        </div>
                      </div>

                      {/* Semester 2 Panel */}
                      <div className="space-y-3 print-card-break">
                        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span className={`w-2.5 h-2.5 rounded-full bg-orange-500`} />
                          <h4 className={`text-sm font-bold uppercase tracking-wide ${
                            isMinecraft 
                              ? 'font-pixel text-xl' 
                              : theme === 'modern-light'
                                ? 'text-black font-black'
                                : 'text-slate-800 dark:text-slate-200'
                          }`}>
                            Semester Genap (II)
                          </h4>
                        </div>

                        <div className="space-y-2">
                          {semester2Items.map(({ dist, kitab }) => {
                            if (!kitab) return null;
                            const isReceived = dist.status === 'received';
                            return (
                              <div
                                key={kitab.id}
                                className={`p-3 border rounded-xl flex items-center justify-between gap-4 transition-all ${
                                  isReceived
                                    ? isMinecraft
                                      ? 'bg-[#1c2c10] border-[#335317]'
                                      : 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-950/40'
                                    : isMinecraft
                                      ? 'bg-[#2b1b11] border-[#3c2a1e]'
                                      : 'bg-slate-50/60 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800/80'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  {/* Cover - Hidden on Print */}
                                  {kitab.imageUrl ? (
                                    <div className="print-no-photo w-9 h-12 rounded shadow-sm overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                                      <img src={getDirectImageUrl(kitab.imageUrl)} alt={kitab.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                                        if (e.currentTarget.parentElement) {
                                          e.currentTarget.parentElement.className = `print-no-photo w-9 h-12 bg-gradient-to-br ${kitab.imageColor} rounded flex flex-col justify-between p-1.5 text-[8px] text-white font-bold shadow-sm shrink-0`;
                                          e.currentTarget.parentElement.innerHTML = `<span class="leading-tight truncate">${kitab.title[0]}</span><span class="text-[6px] opacity-75">${kitab.size}</span>`;
                                        }
                                      }} />
                                    </div>
                                  ) : (
                                    <div className={`print-no-photo w-9 h-12 bg-gradient-to-br ${kitab.imageColor} rounded flex flex-col justify-between p-1.5 text-[8px] text-white font-bold shadow-sm shrink-0`}>
                                      <span className="leading-tight truncate">{kitab.title[0]}</span>
                                      <span className="text-[6px] opacity-75">{kitab.size}</span>
                                    </div>
                                  )}

                                  <div>
                                    <h5 className={`text-xs font-bold leading-tight ${isMinecraft ? 'font-mono text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                                      {kitab.title}
                                    </h5>
                                    <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                                      {kitab.publisher} • {kitab.pages} Hlm • {kitab.size}
                                    </p>
                                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                      Mapel: {kitab.subject}
                                    </p>
                                    {isReceived && (
                                      <p className="text-[9px] text-slate-400 font-mono mt-1">
                                        Diterima: {formatDateString(dist.receivedDate || '')} ({dist.checkedBy})
                                      </p>
                                    )}
                                    {dist.timesReceived > 1 && (
                                      <span className="inline-block mt-1 px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-400 text-[9px] font-bold rounded-md">
                                        Kepemilikan: {dist.timesReceived}x (Beli Baru)
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Checklist Switch - Distribution interaction */}
                                <div className="no-print">
                                  <button
                                    onClick={() => onUpdateDistribution(activeSantri.id, activeYear, kitab.id, !isReceived)}
                                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                                      isReceived
                                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 hover:border-emerald-500 hover:text-emerald-500'
                                    }`}
                                  >
                                    <Check size={16} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                          {semester2Items.length === 0 && (
                            <p className="text-center py-4 text-xs text-slate-400">Tidak ada kitab di semester ini.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Print signature footer - will only render when printing */}
                  <div className="print-only hidden mt-10 border-t border-slate-300 pt-6">
                    <div className="grid grid-cols-2 gap-10 text-center text-xs">
                      <div>
                        <p>Mengetahui,</p>
                        <p className="font-bold mt-12">Kepala Madrasah / Kepengasuhan</p>
                        <p className="text-slate-400">(..................................................)</p>
                      </div>
                      <div>
                        <p>Diverifikasi Oleh,</p>
                        <p className="font-bold mt-12">{adminName || 'Ust. Shodiq'}</p>
                        <p className="text-slate-400">Tim Pengawas Distribusi Kitab</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl">
            <User className="mx-auto text-slate-300 mb-2" size={40} />
            <p className="text-sm text-slate-500">Santri tidak ditemukan. Sesuaikan pencarian Anda di sidebar.</p>
          </div>
        )}
      </div>
    </div>
  );
}
