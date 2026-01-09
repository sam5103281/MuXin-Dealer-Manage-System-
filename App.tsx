import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  LayoutDashboard, Users, Building2, Download, Plus, 
  MapPin, Phone, Mail, ChevronRight, Edit2, Trash2,
  Sparkles, Search, Stethoscope, CheckCircle2, AlertCircle,
  Calendar, ArrowUpDown, Filter, X, LogOut, Lock, Shield, Info, Map as MapIcon, CheckSquare, RefreshCcw, FileSpreadsheet, ExternalLink, Loader2, Upload, AlertTriangle, Settings, ChevronDown, Check, Briefcase
} from 'lucide-react';

import { Distributor, Institution, Zone, User, Account, InstitutionStatus, SystemSettings, SalesRep } from './types';
import { ZONES, CITIES, STANDARD_TYPES } from './constants';
import { INITIAL_DISTRIBUTORS, INITIAL_INSTITUTIONS, INITIAL_ACCOUNTS, INITIAL_SALES_REPS } from './initialData';
import * as GeminiService from './services/geminiService';

// --- Components ---

// Login Component
const LoginView = ({ 
  accounts,
  systemSettings,
  onLogin 
}: { 
  accounts: Account[],
  systemSettings: SystemSettings,
  onLogin: (user: User) => void 
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const account = accounts.find(acc => acc.username === username && acc.password === password);
    
    if (account) {
      onLogin({
        id: account.id,
        name: account.name,
        role: account.role,
        distributorId: account.distributorId
      });
    } else {
      setError('帳號或密碼錯誤');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in-95 duration-300">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-medical-500 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">{systemSettings.title}</h1>
          <p className="text-slate-500">{systemSettings.subtitle}</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
           <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">帳號</label>
            <div className="relative">
              <input 
                required
                type="text"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-medical-500 bg-white"
                placeholder="輸入使用者帳號"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">密碼</label>
             <div className="relative">
              <input 
                required
                type="password"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-medical-500 bg-white"
                placeholder="輸入密碼"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>
          
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="w-full bg-medical-600 hover:bg-medical-700 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-medical-500/30 flex items-center justify-center gap-2"
          >
            登入系統
          </button>
        </form>
      </div>
    </div>
  );
};

// Simple Modal
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children?: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// Multi-select Dropdown Component
const MultiSelectDropdown = ({ 
  options, 
  selected, 
  onChange, 
  label 
}: { 
  options: string[], 
  selected: string[], 
  onChange: (selected: string[]) => void,
  label: string
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter(item => item !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  const displayText = selected.length === 0 ? `所有${label}` : `已選 ${selected.length} 項`;

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full md:w-48 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white hover:border-medical-500 transition-colors"
      >
        <span className="truncate text-gray-700">{displayText}</span>
        <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
      </button>
      
      {isOpen && (
        <div className="absolute z-20 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-60 overflow-y-auto p-1">
            {options.map(option => (
              <div 
                key={option} 
                onClick={() => toggleOption(option)}
                className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer rounded"
              >
                <div className={`w-4 h-4 mr-3 border rounded flex items-center justify-center transition-colors ${selected.includes(option) ? 'bg-medical-600 border-medical-600' : 'border-gray-300'}`}>
                  {selected.includes(option) && <Check className="w-3 h-3 text-white" />}
                </div>
                {option}
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 bg-gray-50 p-2 flex justify-between">
             <button onClick={() => onChange([])} className="text-xs text-gray-500 hover:text-gray-700 px-2">清除</button>
             <button onClick={() => setIsOpen(false)} className="text-xs text-medical-600 font-medium px-2">確認</button>
          </div>
        </div>
      )}
    </div>
  );
};

// Advanced Export Preview Modal
const ExportPreviewModal = ({
  isOpen,
  onClose,
  allInstitutions, // Pass ALL data, not just filtered
  distributors,
  salesReps,
  onConfirm
}: {
  isOpen: boolean;
  onClose: () => void;
  allInstitutions: Institution[];
  distributors: Distributor[];
  salesReps: SalesRep[];
  onConfirm: (selectedIds: Set<string>, filteredData: Institution[]) => void;
}) => {
  // Internal Filters
  const [filterZone, setFilterZone] = useState('All');
  const [filterCity, setFilterCity] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterDistributor, setFilterDistributor] = useState('All');
  const [filterDateYear, setFilterDateYear] = useState('All'); 

  // Get Cities for Filter based on selected Zone within Modal
  const availableCitiesForExport = useMemo(() => {
      if (filterZone === 'All') return CITIES;
      return CITIES.filter(c => c.zone === filterZone);
  }, [filterZone]);

  // Derived filtered list
  const filteredList = useMemo(() => {
    return allInstitutions.filter(inst => {
      const matchZone = filterZone === 'All' || inst.zone === filterZone;
      const matchCity = filterCity === 'All' || inst.city === filterCity;
      const matchType = filterType === 'All' || inst.type === filterType;
      const matchStatus = filterStatus === 'All' || inst.status === filterStatus;
      
      let matchDist = true;
      if (filterDistributor !== 'All') {
        if (filterDistributor === 'Unassigned') matchDist = !inst.distributorId;
        else matchDist = inst.distributorId === filterDistributor;
      }

      let matchDate = true;
      if (filterDateYear !== 'All') {
         if (!inst.assignmentDate) matchDate = false;
         else matchDate = inst.assignmentDate.startsWith(filterDateYear);
      }

      return matchZone && matchCity && matchType && matchStatus && matchDist && matchDate;
    });
  }, [allInstitutions, filterZone, filterCity, filterType, filterStatus, filterDistributor, filterDateYear]);

  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Auto-select all when filtered list changes
  useEffect(() => {
    if (isOpen) {
      setSelectedIds(new Set(filteredList.map(d => d.id)));
    }
  }, [isOpen, filteredList]);

  const toggleAll = () => {
    if (selectedIds.size === filteredList.length && filteredList.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredList.map(d => d.id)));
    }
  };

  const toggleOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="匯出篩選資料">
      <div className="space-y-4">
        
        {/* Internal Filters Grid */}
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
           <div>
              <label className="block text-gray-600 mb-1 font-medium">區域</label>
              <select 
                value={filterZone} 
                onChange={(e) => { setFilterZone(e.target.value); setFilterCity('All'); }} 
                className="w-full border rounded p-2 bg-white"
              >
                <option value="All">所有區域</option>
                {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
              </select>
           </div>
           <div>
              <label className="block text-gray-600 mb-1 font-medium">縣市</label>
              <select 
                value={filterCity} 
                onChange={(e) => setFilterCity(e.target.value)} 
                className="w-full border rounded p-2 bg-white"
              >
                <option value="All">所有縣市</option>
                {availableCitiesForExport.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
           </div>
           {/* Note: Export Modal uses simple select for simplicity, could also be upgraded to MultiSelect later */}
           <div>
              <label className="block text-gray-600 mb-1 font-medium">類型</label>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-full border rounded p-2 bg-white">
                <option value="All">所有類型</option>
                {STANDARD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
           </div>
           <div>
              <label className="block text-gray-600 mb-1 font-medium">目前狀態</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full border rounded p-2 bg-white">
                <option value="All">所有狀態</option>
                <option value="未進行">未進行</option>
                <option value="跟進中">跟進中</option>
                <option value="銷售中">銷售中</option>
              </select>
           </div>
           <div>
              <label className="block text-gray-600 mb-1 font-medium">負責經銷商</label>
              <select value={filterDistributor} onChange={(e) => setFilterDistributor(e.target.value)} className="w-full border rounded p-2 bg-white">
                <option value="All">全部</option>
                <option value="Unassigned">未指派</option>
                {distributors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
           </div>
           <div>
              <label className="block text-gray-600 mb-1 font-medium">指派年份</label>
              <select value={filterDateYear} onChange={(e) => setFilterDateYear(e.target.value)} className="w-full border rounded p-2 bg-white">
                <option value="All">全部</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
           </div>
        </div>

        <div className="flex justify-between items-center px-1">
            <span className="text-sm text-gray-500">符合條件: {filteredList.length} 筆</span>
            <div className="text-sm text-blue-600">已選取: {selectedIds.size} 筆</div>
        </div>

        <div className="border rounded-lg overflow-hidden max-h-[50vh] overflow-y-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-3 w-10">
                  <input 
                    type="checkbox"
                    checked={filteredList.length > 0 && selectedIds.size === filteredList.length}
                    onChange={toggleAll}
                    className="cursor-pointer"
                  />
                </th>
                <th className="p-3">機構名稱</th>
                <th className="p-3">縣市/區域</th>
                <th className="p-3">狀態</th>
                <th className="p-3">經銷商</th>
                <th className="p-3">負責業務</th>
                <th className="p-3">指派日期</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredList.map(inst => {
                const dist = distributors.find(d => d.id === inst.distributorId);
                const rep = salesReps.find(r => r.id === inst.salesRepId);
                const repName = rep ? rep.name : '-';
                return (
                  <tr key={inst.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => toggleOne(inst.id)}>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox"
                        checked={selectedIds.has(inst.id)}
                        onChange={() => toggleOne(inst.id)}
                        className="cursor-pointer"
                      />
                    </td>
                    <td className="p-3 font-medium">{inst.name}</td>
                    <td className="p-3 text-gray-600">{inst.city} <span className="text-xs text-gray-400">({inst.zone})</span></td>
                    <td className="p-3">
                       <span className={`px-2 py-0.5 rounded text-xs ${
                           inst.status === '銷售中' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                       }`}>{inst.status}</span>
                    </td>
                    <td className="p-3 text-gray-600">{dist?.name || '-'}</td>
                    <td className="p-3 text-gray-600">{repName}</td>
                    <td className="p-3 text-gray-600">{inst.assignmentDate || '-'}</td>
                  </tr>
                );
              })}
              {filteredList.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">無符合條件的資料</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
          <button 
            onClick={() => onConfirm(selectedIds, filteredList)}
            disabled={selectedIds.size === 0}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            匯出 CSV
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Import Modal (Smart AI Version with Duplication Check)
interface ImportCandidate {
    data: any;
    isDuplicate: boolean;
    similarTo?: string; // ID or Name of existing
    selected: boolean;
}

const ImportModal = ({ 
  isOpen, 
  onClose, 
  onAdd,
  existingInstitutions
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onAdd: (institutions: any[]) => void;
  existingInstitutions: Institution[];
}) => {
  const [inputText, setInputText] = useState('');
  const [candidates, setCandidates] = useState<ImportCandidate[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processTextData = async (text: string) => {
    setIsAnalyzing(true);
    setCandidates([]);
    try {
        const result = await GeminiService.parseRawImportData(text);
        
        // Check for duplicates
        const processed: ImportCandidate[] = result.map(item => {
            const exactMatch = existingInstitutions.find(e => e.name === item.name);
            const fuzzyMatch = existingInstitutions.find(e => 
                e.city === item.city && (e.name.includes(item.name) || item.name.includes(e.name))
            );
            const duplicate = exactMatch || fuzzyMatch;
            return {
                data: item,
                isDuplicate: !!duplicate,
                similarTo: duplicate ? duplicate.name : undefined,
                selected: !duplicate
            };
        });
        setCandidates(processed);
    } catch (e) {
        console.error(e);
        alert('AI 解析失敗，請確認資料格式或稍後再試。');
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
          setInputText(text); 
          processTextData(text);
      }
    };
    reader.readAsText(file);
  };

  const toggleCandidate = (index: number) => {
      setCandidates(prev => prev.map((c, i) => i === index ? { ...c, selected: !c.selected } : c));
  };

  // NEW: Toggle All Candidates
  const toggleAllCandidates = () => {
    const allSelected = candidates.length > 0 && candidates.every(c => c.selected);
    setCandidates(prev => prev.map(c => ({ ...c, selected: !allSelected })));
  };

  const handleConfirm = () => {
    const toImport = candidates.filter(c => c.selected).map(c => c.data);
    onAdd(toImport);
    setCandidates([]);
    setInputText('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="匯入醫療院所資料 (AI 智能解析)">
      <div className="space-y-6">
        <div className="bg-blue-50 p-4 rounded-lg text-blue-800 text-sm flex gap-2 items-start">
           <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600" />
           <div>
             <p className="font-bold mb-1">支援 Excel (CSV) / 純文字匯入</p>
             <p>AI 會自動偵測並比對系統內是否已有相同機構。</p>
           </div>
        </div>
        <div 
            className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-medical-500 hover:bg-gray-50 transition cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
        >
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".csv,.txt"
                onChange={handleFileChange}
            />
            <div className="flex flex-col items-center gap-2 text-gray-500">
                <Upload className="w-8 h-8" />
                <span className="font-medium">點擊上傳 CSV 或文字檔</span>
            </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1 block">原始內容預覽 / 手動貼上:</label>
          <textarea 
            className="w-full h-24 p-3 border rounded-lg font-mono text-xs bg-gray-50 focus:bg-white focus:ring-2 focus:ring-medical-500 outline-none resize-none"
            placeholder="或在此直接貼上 Excel 複製的內容..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        </div>
        <div className="flex justify-end">
           <button 
            onClick={() => processTextData(inputText)}
            disabled={!inputText.trim() || isAnalyzing}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isAnalyzing ? 'AI 分析中...' : '開始 AI 解析'}
          </button>
        </div>
        {candidates.length > 0 && (
          <div className="border rounded-lg overflow-hidden max-h-64 overflow-y-auto">
             <div className="bg-gray-50 px-4 py-2 text-xs text-gray-500 font-medium border-b border-gray-200 sticky top-0 flex justify-between">
                 <span>解析結果: {candidates.length} 筆</span>
                 <span>已選取: {candidates.filter(c => c.selected).length} 筆</span>
             </div>
             <table className="w-full text-sm text-left">
               <thead className="bg-white text-gray-500 sticky top-[33px] shadow-sm">
                 <tr>
                   <th className="p-2 w-20">
                     <div className="flex items-center gap-1">
                        <input 
                            type="checkbox"
                            checked={candidates.length > 0 && candidates.every(c => c.selected)}
                            onChange={toggleAllCandidates}
                            className="cursor-pointer"
                        />
                        <span className="text-xs">全選</span>
                     </div>
                   </th>
                   <th className="p-2">名稱</th>
                   <th className="p-2">狀態</th>
                   <th className="p-2">類型</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {candidates.map((c, idx) => {
                     return (
                        <tr key={idx} className={`hover:bg-gray-50 ${c.isDuplicate ? 'bg-amber-50/50' : ''}`}>
                            <td className="p-2">
                                <input type="checkbox" checked={c.selected} onChange={() => toggleCandidate(idx)} className="cursor-pointer" />
                            </td>
                            <td className="p-2 font-medium">
                                {c.data.name}
                                {!c.isDuplicate && <div className="text-xs text-gray-400">{c.data.city} {c.data.address}</div>}
                            </td>
                            <td className="p-2">
                                {c.isDuplicate ? (
                                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded">重複</span>
                                ) : (
                                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">新資料</span>
                                )}
                            </td>
                            <td className="p-2 text-gray-500">{c.data.type}</td>
                        </tr>
                     );
                 })}
               </tbody>
             </table>
          </div>
        )}
        {candidates.length > 0 && (
          <div className="flex justify-end gap-3 pt-2 border-t mt-4">
            <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
            <button 
              onClick={handleConfirm}
              className="px-4 py-2 bg-medical-600 text-white rounded-lg hover:bg-medical-700"
            >
              確認匯入 {candidates.filter(c => c.selected).length} 筆資料
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

// Reminder Modal for Review
const ReviewModal = ({ 
  isOpen, 
  onClose, 
  institutions, 
  distributors,
  currentUser,
  onConfirm, 
  onUnassign 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  institutions: Institution[];
  distributors: Distributor[];
  currentUser: User | null;
  onConfirm: (id: string, newDistributorId: string) => void;
  onUnassign: (id: string) => void;
}) => {
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  useEffect(() => {
    if (isOpen) {
      const initial: Record<string, string> = {};
      institutions.forEach(inst => {
        initial[inst.id] = inst.distributorId || '';
      });
      setAssignments(initial);
    }
  }, [isOpen, institutions]);

  const handleDistributorChange = (instId: string, distId: string) => {
    setAssignments(prev => ({ ...prev, [instId]: distId }));
  };

  if (!isOpen || institutions.length === 0) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`📅 合約/負責狀態定期檢核 (${institutions.length}筆)`}>
      <div className="space-y-4">
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-amber-800 text-sm flex items-start">
          <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <p>以下醫療機構的經銷指派已超過 3 個月未確認。請確認是否續約或指派新的負責經銷商。</p>
        </div>
        <div className="max-h-[60vh] overflow-y-auto space-y-3">
          {institutions.map(inst => {
            return (
              <div key={inst.id} className="p-4 border border-gray-200 rounded-lg bg-white shadow-sm flex flex-col justify-between gap-4">
                <div>
                  <h4 className="font-bold text-gray-800 flex items-center gap-2">
                    {inst.name}
                    <span className="text-xs font-normal px-2 py-0.5 bg-gray-100 rounded text-gray-500">{inst.type}</span>
                  </h4>
                  <p className="text-xs text-gray-400 mt-1">上次確認: {inst.lastConfirmedDate}</p>
                </div>
                {currentUser?.role === 'admin' && (
                  <div className="flex flex-col md:flex-row gap-3 items-start md:items-center bg-gray-50 p-3 rounded-lg">
                    <div className="flex-1 w-full md:w-auto">
                        <label className="text-xs text-gray-500 mb-1 block">指派負責經銷商:</label>
                        <select 
                            value={assignments[inst.id] || ''}
                            onChange={(e) => handleDistributorChange(inst.id, e.target.value)}
                            className="w-full md:w-64 p-2 text-sm border border-gray-300 rounded outline-none focus:border-medical-500 bg-white"
                        >
                            <option value="">-- 未指派 --</option>
                            {distributors.map(d => (
                                <option key={d.id} value={d.id}>{d.name} ({d.zone})</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto justify-end">
                        <button 
                        onClick={() => onUnassign(inst.id)}
                        className="px-3 py-2 text-xs md:text-sm border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition whitespace-nowrap"
                        >
                        取消指派
                        </button>
                        <button 
                        onClick={() => onConfirm(inst.id, assignments[inst.id] || '')}
                        className="px-3 py-2 text-xs md:text-sm bg-medical-600 text-white hover:bg-medical-700 rounded-lg transition whitespace-nowrap shadow-sm"
                        >
                        確認 / 更新指派
                        </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {currentUser?.role !== 'admin' && (
           <div className="text-right text-xs text-gray-400 mt-2">
             * 您為檢視權限，請聯繫管理員進行狀態更新。
           </div>
        )}
        <div className="flex justify-end pt-4 border-t">
          <button onClick={onClose} className="text-gray-500 text-sm hover:underline">
            {currentUser?.role === 'admin' ? '稍後處理' : '關閉'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Inline Editable Cell Component
const EditableCell = ({
  value,
  type = 'text',
  options = [],
  onChange,
  onBlur,
  isEditing,
  onStartEditing,
  displayValue 
}: {
  value: string;
  type?: 'text' | 'select' | 'date';
  options?: { label: string; value: string }[];
  onChange: (val: string) => void;
  onBlur: () => void;
  isEditing: boolean;
  onStartEditing: () => void;
  displayValue?: React.ReactNode;
}) => {
  const inputRef = useRef<HTMLInputElement | HTMLSelectElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  if (!isEditing) {
    return (
      <div 
        onClick={onStartEditing} 
        className="cursor-pointer hover:bg-gray-100 p-1 rounded -ml-1 min-h-[1.5rem] flex items-center transition-colors group"
      >
        {displayValue || value || <span className="text-gray-300 italic text-xs">空</span>}
        <Edit2 className="w-3 h-3 text-gray-300 opacity-0 group-hover:opacity-100 ml-auto flex-shrink-0" />
      </div>
    );
  }

  if (type === 'select') {
    return (
      <select
        ref={inputRef as any}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          onBlur();
        }}
        onBlur={onBlur}
        className="w-full p-1 text-sm border border-medical-500 rounded outline-none bg-white shadow-sm"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    );
  }

  return (
    <input
      ref={inputRef as any}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onBlur();
      }}
      className="w-full p-1 text-sm border border-medical-500 rounded outline-none bg-white shadow-sm"
    />
  );
};

// Helper for Pie Chart Labels
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent === 0) return null;

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// --- Main App ---

export default function App() {
  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  
  // --- System Settings State ---
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    title: 'Muxin',
    subtitle: 'InnForce貼片經銷管理系統'
  });

  // --- Data State ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'distributors' | 'institutions' | 'accounts'>('dashboard');
  const [distributors, setDistributors] = useState<Distributor[]>(INITIAL_DISTRIBUTORS);
  const [salesReps, setSalesReps] = useState<SalesRep[]>(INITIAL_SALES_REPS);
  
  // Institution Logic - Reverted to only custom institutions
  const [institutions, setInstitutions] = useState<Institution[]>(INITIAL_INSTITUTIONS);

  // Determine Available Types - Reverted to standard types only
  const availableTypes = STANDARD_TYPES;

  // Selection / Modal State
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null); 
  const [isDistributorModalOpen, setIsDistributorModalOpen] = useState(false);
  const [isInstitutionModalOpen, setIsInstitutionModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isAutoAddModalOpen, setIsAutoAddModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  
  const [editingDistributor, setEditingDistributor] = useState<Distributor | null>(null);
  const [editingInstitution, setEditingInstitution] = useState<Institution | null>(null);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  
  const [editingCell, setEditingCell] = useState<{ id: string, field: string } | null>(null);

  // State for Sales Rep Management Modal (Mini Modal inside Distributor Detail)
  const [isSalesRepModalOpen, setIsSalesRepModalOpen] = useState(false);
  const [editingSalesRep, setEditingSalesRep] = useState<SalesRep | null>(null);

  // Sorting & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterZone, setFilterZone] = useState<string>('All');
  const [filterCity, setFilterCity] = useState<string>('All');
  
  // NEW: Multi-select filter for Type
  const [filterTypes, setFilterTypes] = useState<string[]>([]);
  
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterDistributor, setFilterDistributor] = useState<string>('All');
  const [filterSalesRep, setFilterSalesRep] = useState<string>('All');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Institution | 'distributorName' | 'salesRepName' | 'status' | 'type'; direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' });

  // Reminder State
  const [expiredInstitutions, setExpiredInstitutions] = useState<Institution[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // --- Effects ---
  
  // Check for expired assignments
  useEffect(() => {
    if (institutions.length === 0) return;
    const today = new Date();
    const expired = institutions.filter(inst => {
      if (!inst.distributorId || !inst.lastConfirmedDate) return false;
      const lastDate = new Date(inst.lastConfirmedDate);
      const diffTime = today.getTime() - lastDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      return diffDays >= 90;
    });
    if (expired.length > 0) {
      setExpiredInstitutions(expired);
    } else {
      setExpiredInstitutions([]);
    }
  }, [institutions]); 

  // Open modal ONLY when user logs in (Admin Only)
  useEffect(() => {
    if (currentUser?.role === 'admin') {
        const today = new Date();
        const expired = institutions.filter(inst => {
            if (!inst.distributorId || !inst.lastConfirmedDate) return false;
            const lastDate = new Date(inst.lastConfirmedDate);
            const diffTime = today.getTime() - lastDate.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            return diffDays >= 90;
        });

        if (expired.length > 0) {
            setExpiredInstitutions(expired);
            setIsReviewModalOpen(true);
        }
    }
  }, [currentUser]); 

  // --- Derived Data ---
  
  const dashboardStats = useMemo(() => {
    const zoneData = ZONES.map(zone => ({
      name: zone,
      distributors: distributors.filter(d => d.zone === zone).length,
      assignedInst: institutions.filter(i => i.zone === zone && i.distributorId).length,
      unassignedInst: institutions.filter(i => i.zone === zone && !i.distributorId).length,
    }));
    
    const assignedCount = institutions.filter(i => i.distributorId).length;
    const coverageRate = institutions.length > 0 ? Math.round((assignedCount / institutions.length) * 100) : 0;

    return { zoneData, coverageRate, assignedCount, totalInstitutions: institutions.length };
  }, [distributors, institutions]);

  // Filtered Institutions Logic
  const filteredInstitutions = useMemo(() => {
    return institutions.filter(i => {
        const matchesSearch = i.name.includes(searchQuery) || i.city.includes(searchQuery) || i.address.includes(searchQuery);
        const matchesZone = filterZone === 'All' || i.zone === filterZone;
        const matchesCity = filterCity === 'All' || i.city === filterCity;
        
        // Multi-select Type Logic
        const matchesType = filterTypes.length === 0 || filterTypes.includes(i.type);

        let matchesDistributor = true;
        if (filterDistributor !== 'All') {
            if (filterDistributor === 'Unassigned') matchesDistributor = !i.distributorId;
            else matchesDistributor = i.distributorId === filterDistributor;
        }

        let matchesSalesRep = true;
        if (filterSalesRep !== 'All') {
            if (filterSalesRep === 'Unassigned') matchesSalesRep = !i.salesRepId;
            else matchesSalesRep = i.salesRepId === filterSalesRep;
        }

        let matchesStatus = true;
        if (filterStatus !== 'All') {
          if (filterStatus === 'Assigned') matchesStatus = !!i.distributorId;
          else if (filterStatus === 'Unassigned') matchesStatus = !i.distributorId;
          else if (filterStatus === 'ReviewNeeded') {
             if (!i.distributorId || !i.lastConfirmedDate) matchesStatus = false;
             else {
                 const diffDays = Math.ceil((new Date().getTime() - new Date(i.lastConfirmedDate).getTime()) / (1000 * 60 * 60 * 24));
                 matchesStatus = diffDays >= 90;
             }
          } else {
             matchesStatus = i.status === filterStatus;
          }
        }
        return matchesSearch && matchesZone && matchesCity && matchesType && matchesStatus && matchesDistributor && matchesSalesRep;
    });
  }, [institutions, searchQuery, filterZone, filterCity, filterTypes, filterStatus, filterDistributor, filterSalesRep]);

  const availableCities = useMemo(() => {
      if (filterZone === 'All') return CITIES;
      return CITIES.filter(c => c.zone === filterZone);
  }, [filterZone]);

  // Available Sales Reps for Filters
  const availableSalesRepsForFilter = useMemo(() => {
      // If user is admin, show all reps or filter by selected distributor
      // If user is distributor, show only their reps
      if (!currentUser) return [];
      
      let relevantReps = salesReps;

      if (currentUser.role === 'distributor') {
          relevantReps = salesReps.filter(sr => sr.distributorId === currentUser.distributorId);
      } else if (filterDistributor !== 'All' && filterDistributor !== 'Unassigned') {
          relevantReps = salesReps.filter(sr => sr.distributorId === filterDistributor);
      }

      return relevantReps;
  }, [currentUser, salesReps, filterDistributor]);

  if (!currentUser) {
    return (
        <LoginView 
            accounts={accounts} 
            systemSettings={systemSettings}
            onLogin={(user) => {
                setCurrentUser(user);
                setActiveTab('dashboard'); 
            }} 
        />
    );
  }

  // --- Helpers ---

  const handleExportConfirm = (selectedIds: Set<string>, filteredData: Institution[]) => {
    const headers = ['機構名稱', '區域', '縣市', '地址', '類型', '目前狀態', '負責經銷商', '經銷商電話', '負責業務', '指派日期', '上次確認日期'];
    const rows = filteredData
      .filter(inst => selectedIds.has(inst.id))
      .map(inst => {
        const dist = distributors.find(d => d.id === inst.distributorId);
        const rep = salesReps.find(r => r.id === inst.salesRepId);
        
        // Visibility Logic for Export
        let repName = '-';
        if (currentUser.role === 'admin') {
            repName = rep?.name || '未指派';
        } else if (currentUser.role === 'distributor' && inst.distributorId === currentUser.distributorId) {
            repName = rep?.name || '未指派';
        }

        return [
          inst.name,
          inst.zone,
          inst.city,
          inst.address,
          inst.type,
          inst.status,
          dist ? dist.name : '未指派',
          dist ? dist.phone : '-',
          repName,
          inst.assignmentDate || '-',
          inst.lastConfirmedDate || '-'
        ].map(field => `"${field}"`).join(',');
      });
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `medical_distribution_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportModalOpen(false);
  };

  const handleAutoAdd = (newItems: any[]) => {
      if (currentUser.role !== 'admin') return;
      const toAdd: Institution[] = newItems.map(item => ({
        id: crypto.randomUUID(),
        name: item.name,
        zone: item.zone,
        city: item.city,
        type: item.type,
        address: item.address,
        status: '未進行',
        distributorId: null,
        salesRepId: null,
        assignmentDate: null,
        lastConfirmedDate: null
      }));
      setInstitutions(prev => [...prev, ...toAdd]);
  };

  const handleSort = (key: keyof Institution | 'distributorName' | 'salesRepName' | 'status' | 'type') => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleReviewConfirm = (id: string, newDistributorId: string) => {
    if (currentUser.role !== 'admin') return;
    const todayStr = new Date().toISOString().split('T')[0];
    
    setInstitutions(prev => prev.map(inst => {
      if (inst.id !== id) return inst;
      return {
          ...inst,
          distributorId: newDistributorId,
          salesRepId: newDistributorId === inst.distributorId ? inst.salesRepId : null, // Reset rep if distributor changes
          lastConfirmedDate: todayStr,
          assignmentDate: todayStr,
          status: newDistributorId ? '跟進中' : '未進行' 
      };
    }));
    setExpiredInstitutions(prev => prev.filter(i => i.id !== id));
  };

  const handleReviewUnassign = (id: string) => {
    if (currentUser.role !== 'admin') return;
    setInstitutions(prev => prev.map(inst => 
      inst.id === id ? { ...inst, distributorId: null, salesRepId: null, assignmentDate: null, lastConfirmedDate: null, status: '未進行' } : inst
    ));
    setExpiredInstitutions(prev => prev.filter(i => i.id !== id));
  };

  const handleInlineUpdate = (id: string, field: keyof Institution, value: string) => {
    const inst = institutions.find(i => i.id === id);
    if (!inst) return;
    
    const isAdmin = currentUser?.role === 'admin';
    const isOwner = currentUser?.role === 'distributor' && inst.distributorId === currentUser.distributorId;
    if (!isAdmin && isOwner) {
       // Owners can update address, status, salesRepId (if we expose it)
       if (field !== 'address' && field !== 'status' && field !== 'salesRepId') return; 
    }
    if (!isAdmin && !isOwner) return;

    setInstitutions(prev => prev.map(inst => {
      if (inst.id !== id) return inst;
      const updates: any = { [field]: value };
      
      // Special logic for distributor change
      if (field === 'distributorId') {
        const todayStr = new Date().toISOString().split('T')[0];
        if (value && value !== inst.distributorId) {
             updates.assignmentDate = todayStr; // Update 1: Set to current date
             updates.lastConfirmedDate = todayStr;
             updates.salesRepId = null; // Clear sales rep on distributor change
             if (inst.status === '未進行') updates.status = '跟進中';
        } else if (!value) {
             updates.assignmentDate = null;
             updates.lastConfirmedDate = null;
             updates.salesRepId = null;
             updates.status = '未進行';
        }
      }
      if (field === 'lastConfirmedDate') {
          updates[field] = value;
      }
      if (field === 'assignmentDate') {
          updates['assignmentDate'] = value;
          updates['lastConfirmedDate'] = value; 
      }
      return { ...inst, ...updates };
    }));
  };

  // --- Distributor Management Logic ---
  const saveDistributor = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (currentUser?.role !== 'admin') return;
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries()) as any;
    if (editingDistributor) {
      setDistributors(prev => prev.map(d => d.id === editingDistributor.id ? { ...d, ...data } : d));
    } else {
      const newId = `dist_${Date.now()}`;
      setDistributors(prev => [...prev, { id: newId, ...data }]);
    }
    setIsDistributorModalOpen(false);
  };

  const deleteDistributor = (id: string) => {
    if (currentUser?.role !== 'admin') return;
    if (!window.confirm('確定要刪除此經銷商嗎？相關聯的機構將變為未指派狀態，業務資料也將被刪除。')) return;
    setDistributors(prev => prev.filter(d => d.id !== id));
    // Remove Sales Reps
    setSalesReps(prev => prev.filter(sr => sr.distributorId !== id));
    // Unassign Institutions
    setInstitutions(prev => prev.map(inst => 
      inst.distributorId === id 
        ? { ...inst, distributorId: null, salesRepId: null, assignmentDate: null, lastConfirmedDate: null, status: '未進行' } 
        : inst
    ));
    if (selectedDistributor?.id === id) setSelectedDistributor(null);
  };

  // --- Sales Rep Management Logic ---
  const saveSalesRep = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      // Permission check: Admin or the specific distributor
      if (!selectedDistributor) return;
      if (currentUser?.role !== 'admin' && currentUser?.distributorId !== selectedDistributor.id) return;

      const formData = new FormData(e.currentTarget);
      const data = Object.fromEntries(formData.entries()) as any;
      
      if (editingSalesRep) {
          setSalesReps(prev => prev.map(sr => sr.id === editingSalesRep.id ? { ...sr, ...data } : sr));
      } else {
          const newId = `rep_${Date.now()}`;
          setSalesReps(prev => [...prev, { id: newId, distributorId: selectedDistributor.id, ...data }]);
      }
      setIsSalesRepModalOpen(false);
  };

  const deleteSalesRep = (id: string) => {
      // Permission check
      if (!selectedDistributor) return;
      if (currentUser?.role !== 'admin' && currentUser?.distributorId !== selectedDistributor.id) return;

      if (!window.confirm('確定要刪除此業務嗎？相關聯的機構將變為業務未指派狀態。')) return;
      
      setSalesReps(prev => prev.filter(sr => sr.id !== id));
      // Unassign institutions that had this sales rep
      setInstitutions(prev => prev.map(inst => 
          inst.salesRepId === id ? { ...inst, salesRepId: null } : inst
      ));
  };

  // --- Institution Management Logic ---
  const saveInstitution = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (currentUser?.role !== 'admin') return;
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries()) as any;
    const todayStr = new Date().toISOString().split('T')[0];
    
    if (editingInstitution) {
      setInstitutions(prev => prev.map(inst => {
        if (inst.id !== editingInstitution.id) return inst;
        let updates: any = { ...data };
        const newDistId = data.distributorId || null;
        
        // Handle Distributor Change logic
        if (newDistId && newDistId !== inst.distributorId) {
            updates.assignmentDate = todayStr;
            updates.lastConfirmedDate = todayStr;
            updates.salesRepId = null; // Reset sales rep
            if (inst.status === '未進行') updates.status = '跟進中';
        } else if (!newDistId) {
             updates.assignmentDate = null;
             updates.lastConfirmedDate = null;
             updates.salesRepId = null;
             updates.status = '未進行';
        } else {
            // Distributor didn't change, check if Sales Rep changed manually via form
            // Form data might have salesRepId as empty string if "Unassigned" selected
            updates.salesRepId = data.salesRepId || null;
        }

        if (data.assignmentDate) {
            updates.assignmentDate = data.assignmentDate;
            updates.lastConfirmedDate = data.assignmentDate; 
        }
        return { ...inst, ...updates };
      }));
    } else {
      const newId = crypto.randomUUID();
      const newInst: Institution = {
          id: newId,
          name: data.name,
          zone: data.zone,
          city: data.city,
          type: data.type,
          address: data.address,
          status: data.status,
          distributorId: data.distributorId || null,
          salesRepId: data.salesRepId || null,
          assignmentDate: data.assignmentDate || (data.distributorId ? todayStr : null),
          lastConfirmedDate: data.distributorId ? (data.assignmentDate || todayStr) : null
      };
      setInstitutions(prev => [...prev, newInst]);
    }
    setIsInstitutionModalOpen(false);
  };

  const deleteInstitution = (id: string) => {
    if (currentUser?.role !== 'admin') return;
    if (!window.confirm('確定要刪除此機構嗎？')) return;
    setInstitutions(prev => prev.filter(i => i.id !== id));
  };

  const saveAccount = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (currentUser?.role !== 'admin') return;
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries()) as any;
    if (editingAccount) {
      setAccounts(prev => prev.map(acc => acc.id === editingAccount.id ? { ...acc, ...data } : acc));
    } else {
      const newId = `acc_${Date.now()}`;
      setAccounts(prev => [...prev, { id: newId, ...data }]);
    }
    setIsAccountModalOpen(false);
  };

  const deleteAccount = (id: string) => {
    if (currentUser?.role !== 'admin') return;
    if (!window.confirm('確定要刪除此帳號嗎？')) return;
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  // --- Views ---

  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white flex items-center justify-between transition hover:shadow-xl hover:scale-[1.02] transform duration-200">
          <div>
            <p className="text-blue-100 text-sm font-medium mb-1">總經銷商</p>
            <p className="text-4xl font-bold">{distributors.length}</p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Users className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-6 rounded-xl shadow-lg text-white flex items-center justify-between transition hover:shadow-xl hover:scale-[1.02] transform duration-200">
          <div>
            <p className="text-indigo-100 text-sm font-medium mb-1">總醫療機構</p>
            <p className="text-4xl font-bold">{institutions.length}</p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Building2 className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-xl shadow-lg text-white flex items-center justify-between transition hover:shadow-xl hover:scale-[1.02] transform duration-200">
          <div>
            <p className="text-emerald-100 text-sm font-medium mb-1">覆蓋率</p>
            <p className="text-4xl font-bold">{dashboardStats.coverageRate}%</p>
            <p className="text-xs text-emerald-100 mt-1 opacity-80">已指派 {dashboardStats.assignedCount} 家</p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-6 rounded-xl shadow-lg text-white flex items-center justify-between transition hover:shadow-xl hover:scale-[1.02] transform duration-200">
          <div>
            <p className="text-amber-100 text-sm font-medium mb-1">需檢核項目</p>
            <p className="text-4xl font-bold">{expiredInstitutions.length}</p>
            <p className="text-xs text-amber-100 mt-1 opacity-80">超過3個月未確認</p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <RefreshCcw className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2">
            <MapIcon className="w-5 h-5 text-gray-400" />
            區域分佈 (經銷商 vs 機構)
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardStats.zoneData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip cursor={{fill: 'transparent'}} />
                <Legend />
                <Bar dataKey="distributors" name="經銷商數" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                <Bar dataKey="assignedInst" name="已指派機構" stackId="inst" fill="#10b981" radius={[0, 0, 0, 0]} maxBarSize={50} />
                <Bar dataKey="unassignedInst" name="未指派機構" stackId="inst" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-gray-400" />
            機構類型佔比
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: '醫學中心', value: institutions.filter(i => i.type === '醫學中心').length },
                    { name: '區域醫院', value: institutions.filter(i => i.type === '區域醫院').length },
                    { name: '地區醫院', value: institutions.filter(i => i.type === '地區醫院').length },
                    { name: '診所', value: institutions.filter(i => i.type.includes('診所')).length }, // Group all clinics
                    { name: '治療所', value: institutions.filter(i => i.type === '治療所').length },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={renderCustomizedLabel}
                  labelLine={false}
                >
                  <Cell fill="#1e40af" /> {/* 醫學中心 Blue 800 */}
                  <Cell fill="#3b82f6" /> {/* 區域醫院 Blue 500 */}
                  <Cell fill="#60a5fa" /> {/* 地區醫院 Blue 400 */}
                  <Cell fill="#10b981" /> {/* 診所 Emerald 500 */}
                  <Cell fill="#8b5cf6" /> {/* 治療所 Violet 500 */}
                </Pie>
                <RechartsTooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDistributors = () => {
    const filteredDistributors = distributors.filter(d => 
      (filterZone === 'All' || d.zone === filterZone) &&
      d.name.includes(searchQuery)
    );
    
    // Permission check for viewing detail: Admin or Self
    const canViewDetail = (distId: string) => {
        return currentUser.role === 'admin' || currentUser.distributorId === distId;
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="搜尋經銷商..." 
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {currentUser?.role === 'admin' && (
              <button 
                onClick={() => { setEditingDistributor(null); setIsDistributorModalOpen(true); }}
                className="p-2 bg-medical-600 text-white rounded-lg hover:bg-medical-700 transition"
              >
                <Plus className="w-5 h-5" />
              </button>
            )}
          </div>
          <div className="space-y-3 h-[calc(100vh-250px)] overflow-y-auto pr-2">
            {filteredDistributors.map(dist => (
              <div 
                key={dist.id}
                onClick={() => {
                    if(canViewDetail(dist.id)) setSelectedDistributor(dist);
                }}
                className={`p-4 rounded-xl border transition-all ${
                  selectedDistributor?.id === dist.id 
                    ? 'border-medical-500 bg-medical-50 ring-1 ring-medical-500' 
                    : 'border-gray-100 bg-white hover:border-medical-200'
                } ${canViewDetail(dist.id) ? 'cursor-pointer hover:shadow-md' : 'cursor-not-allowed opacity-70'}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-800">{dist.name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        dist.zone === Zone.NORTH ? 'bg-red-100 text-red-700' :
                        dist.zone === Zone.CENTRAL ? 'bg-orange-100 text-orange-700' :
                        dist.zone === Zone.SOUTH ? 'bg-green-100 text-green-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {dist.zone}
                      </span>
                      <span>{dist.contactPerson}</span>
                    </div>
                  </div>
                  {canViewDetail(dist.id) && (
                    <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${selectedDistributor?.id === dist.id ? 'rotate-90' : ''}`} />
                  )}
                </div>
              </div>
            ))}
            {filteredDistributors.length === 0 && (
              <div className="text-center py-8 text-gray-400">無相關經銷商資料</div>
            )}
          </div>
        </div>
        <div className="lg:col-span-2">
          {selectedDistributor ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-slate-50">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    {selectedDistributor.name}
                    <span className="text-sm font-normal px-2 py-1 bg-medical-100 text-medical-700 rounded-full">
                      {selectedDistributor.zone}
                    </span>
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2"><Users className="w-4 h-4" />{selectedDistributor.contactPerson}</div>
                    <div className="flex items-center gap-2"><Phone className="w-4 h-4" />{selectedDistributor.phone}</div>
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4" />{selectedDistributor.email}</div>
                  </div>
                </div>
                {currentUser?.role === 'admin' && (
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingDistributor(selectedDistributor); setIsDistributorModalOpen(true); }} className="p-2 text-gray-500 hover:text-medical-600 hover:bg-white rounded-lg transition"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => deleteDistributor(selectedDistributor.id)} className="p-2 text-gray-500 hover:text-red-600 hover:bg-white rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                  </div>
                )}
              </div>
              
              <div className="p-6 flex-1 overflow-y-auto">
                {/* Sales Rep Section */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-700 flex items-center gap-2"><Briefcase className="w-5 h-5 text-medical-600" />業務團隊管理</h3>
                        <button onClick={() => { setEditingSalesRep(null); setIsSalesRepModalOpen(true); }} className="text-sm text-medical-600 hover:text-medical-700 font-medium flex items-center gap-1 bg-medical-50 px-3 py-1.5 rounded-lg border border-medical-100"><Plus className="w-3 h-3" />新增業務</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {salesReps.filter(sr => sr.distributorId === selectedDistributor.id).map(rep => (
                            <div key={rep.id} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg hover:border-gray-300 transition-colors shadow-sm">
                                <div>
                                    <div className="font-bold text-gray-800">{rep.name}</div>
                                    <div className="text-xs text-gray-500">{rep.phone}</div>
                                    {rep.email && <div className="text-xs text-gray-400">{rep.email}</div>}
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => { setEditingSalesRep(rep); setIsSalesRepModalOpen(true); }} className="p-1.5 text-gray-400 hover:text-medical-600 hover:bg-gray-50 rounded transition"><Edit2 className="w-3 h-3" /></button>
                                    <button onClick={() => deleteSalesRep(rep.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-gray-50 rounded transition"><Trash2 className="w-3 h-3" /></button>
                                </div>
                            </div>
                        ))}
                        {salesReps.filter(sr => sr.distributorId === selectedDistributor.id).length === 0 && (
                            <div className="col-span-2 text-center py-4 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 text-sm">尚未建立業務資料</div>
                        )}
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-6">
                    <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-medical-600" />負責醫療機構 ({institutions.filter(i => i.distributorId === selectedDistributor.id).length})</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {institutions.filter(i => i.distributorId === selectedDistributor.id).map(inst => {
                        const assignedRep = salesReps.find(sr => sr.id === inst.salesRepId);
                        return (
                            <div key={inst.id} className="p-4 border border-gray-100 rounded-lg hover:shadow-sm transition bg-gray-50">
                            <div className="flex justify-between">
                                <h4 className="font-semibold text-gray-800">{inst.name}</h4>
                                <span className="text-xs px-2 py-1 bg-white border rounded text-gray-500">{inst.type}</span>
                            </div>
                            <div className="mt-2 text-sm text-gray-500 flex flex-col gap-1">
                                <div className="flex items-center gap-1"><MapPin className="w-3 h-3" />{inst.city} {inst.address}</div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1 mt-1">
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${inst.status === '銷售中' ? 'bg-green-100 text-green-700' : inst.status === '跟進中' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{inst.status}</span>
                                    </div>
                                    {assignedRep && (
                                        <div className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100 flex items-center gap-1">
                                            <Briefcase className="w-3 h-3" />
                                            {assignedRep.name}
                                        </div>
                                    )}
                                </div>
                            </div>
                            </div>
                        );
                    })}
                    {institutions.filter(i => i.distributorId === selectedDistributor.id).length === 0 && (
                        <div className="col-span-2 text-center py-8 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">尚未指派任何機構</div>
                    )}
                    </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200"><Users className="w-16 h-16 mb-4 opacity-20" /><p>請選擇左側經銷商以查看詳細資料</p></div>
          )}
        </div>
      </div>
    );
  };

  const renderInstitutions = () => {
    const sortedInstitutions = [...filteredInstitutions].sort((a, b) => {
        let aValue: any = '';
        let bValue: any = '';

        if (sortConfig.key === 'distributorName') {
            aValue = distributors.find(d => d.id === a.distributorId)?.name || '';
            bValue = distributors.find(d => d.id === b.distributorId)?.name || '';
        } else if (sortConfig.key === 'salesRepName') {
            aValue = salesReps.find(r => r.id === a.salesRepId)?.name || '';
            bValue = salesReps.find(r => r.id === b.salesRepId)?.name || '';
        } else {
            aValue = a[sortConfig.key];
            bValue = b[sortConfig.key];
        }

        if (aValue === null) aValue = '';
        if (bValue === null) bValue = '';
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const SortIcon = ({ colKey }: { colKey: keyof Institution | 'distributorName' | 'salesRepName' | 'status' | 'type' }) => (
        <ArrowUpDown className={`w-4 h-4 inline-block ml-1 cursor-pointer transition-opacity ${sortConfig.key === colKey ? 'opacity-100 text-medical-600' : 'opacity-30 hover:opacity-100'}`} />
    );

    const isAdmin = currentUser?.role === 'admin';
    const canEdit = (inst: Institution) => {
        return isAdmin || (currentUser?.role === 'distributor' && currentUser.distributorId === inst.distributorId);
    };

    return (
      <div className="space-y-4 animate-in fade-in duration-500">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          
          {/* Search */}
          <div className="flex items-center space-x-2 w-full xl:w-auto flex-1">
             <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input type="text" placeholder="搜尋機構名稱、地址..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
             </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
            
            <div className="flex items-center gap-2 border-r pr-2 mr-2 border-gray-200"><Filter className="w-4 h-4 text-gray-400" /><span className="text-sm font-medium text-gray-600">篩選:</span></div>
            
            <select value={filterZone} onChange={(e) => { setFilterZone(e.target.value); setFilterCity('All'); }} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-medical-500 bg-white">
              <option value="All">所有區域</option>
              {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
            </select>
            
            <select value={filterCity} onChange={(e) => setFilterCity(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-medical-500 bg-white">
              <option value="All">所有縣市</option>
              {availableCities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
            
            {/* Multi-Select for Type */}
            <MultiSelectDropdown 
                label="類型"
                options={availableTypes} 
                selected={filterTypes} 
                onChange={setFilterTypes} 
            />

            <select value={filterDistributor} onChange={(e) => setFilterDistributor(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-medical-500 bg-white">
              <option value="All">負責經銷商: 全部</option>
              <option value="Unassigned">未指派</option>
              {distributors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>

            {/* Sales Rep Filter */}
            <select value={filterSalesRep} onChange={(e) => setFilterSalesRep(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-medical-500 bg-white max-w-[150px]">
              <option value="All">負責業務: 全部</option>
              <option value="Unassigned">未指派</option>
              {availableSalesRepsForFilter.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-medical-500 bg-white">
              <option value="All">所有狀態</option>
              <option value="Assigned">已指派</option>
              <option value="Unassigned">未指派</option>
              <option value="ReviewNeeded">⚠️ 需檢核</option>
              <option value="未進行">未進行</option>
              <option value="跟進中">跟進中</option>
              <option value="銷售中">銷售中</option>
            </select>
            
             {currentUser?.role === 'admin' && (
               <button onClick={() => { setEditingInstitution(null); setIsInstitutionModalOpen(true); }} className="ml-2 flex items-center space-x-2 bg-medical-600 text-white px-4 py-2 rounded-lg hover:bg-medical-700 transition shadow-sm whitespace-nowrap"><Plus className="w-4 h-4" /><span className="hidden sm:inline">新增</span></button>
             )}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1000px]">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
                <tr>
                    <th className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 w-[22%]" onClick={() => handleSort('name')}>機構名稱 / 地址 <SortIcon colKey="name" /></th>
                    <th className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 w-[11%]" onClick={() => handleSort('zone')}>區域 / 縣市 <SortIcon colKey="zone" /></th>
                    <th className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 w-[11%]" onClick={() => handleSort('type')}>類型 <SortIcon colKey="type" /></th>
                    <th className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 w-[11%]" onClick={() => handleSort('status')}>目前狀態 <SortIcon colKey="status" /></th>
                    <th className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 w-[11%]" onClick={() => handleSort('distributorName')}>負責經銷商 <SortIcon colKey="distributorName" /></th>
                    <th className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 w-[11%]" onClick={() => handleSort('salesRepName')}>負責業務 <SortIcon colKey="salesRepName" /></th>
                    <th className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-100 w-[11%]" onClick={() => handleSort('assignmentDate')}>指派/檢核 <SortIcon colKey="assignmentDate" /></th>
                    {currentUser?.role === 'admin' && <th className="px-4 py-3 font-medium text-right w-[12%]">操作</th>}
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                {sortedInstitutions.map(inst => {
                    const distributor = distributors.find(d => d.id === inst.distributorId);
                    
                    // Visibility Logic for Sales Rep Column
                    let displayRepName = '-';
                    let repOptions: {label:string, value:string}[] = [];
                    let canEditRep = false;

                    // 1. Is user Admin? Yes -> See All.
                    // 2. Is user Distributor? Yes -> Check if inst belongs to them.
                    const isMyInstitution = currentUser.role === 'admin' || (currentUser.role === 'distributor' && inst.distributorId === currentUser.distributorId);

                    if (isMyInstitution) {
                        const rep = salesReps.find(r => r.id === inst.salesRepId);
                        displayRepName = rep ? rep.name : (inst.distributorId ? '未指派' : '-');
                        
                        if (inst.distributorId) {
                            // Filter reps belonging to the assigned distributor
                            const relevantReps = salesReps.filter(sr => sr.distributorId === inst.distributorId);
                            repOptions = [{ label: '未指派', value: '' }, ...relevantReps.map(r => ({ label: r.name, value: r.id }))];
                            canEditRep = true;
                        }
                    }

                    let statusBadge = null;
                    if (inst.distributorId && inst.lastConfirmedDate) {
                        const diffDays = Math.ceil((new Date().getTime() - new Date(inst.lastConfirmedDate).getTime()) / (1000 * 60 * 60 * 24));
                        if (diffDays >= 90) {
                            statusBadge = (<span className="flex items-center text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 mt-1 w-fit" title="超過3個月未確認"><AlertCircle className="w-3 h-3 mr-1" />需檢核</span>);
                        }
                    }
                    return (
                    <tr key={inst.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-gray-800 flex items-center">
                            <EditableCell value={inst.name} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'name'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'name' })} onChange={(val) => handleInlineUpdate(inst.id, 'name', val)} onBlur={() => setEditingCell(null)}/>
                          </div>
                          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1 group">
                             <div className="flex-grow">
                                <EditableCell value={inst.address} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'address'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'address' })} onChange={(val) => handleInlineUpdate(inst.id, 'address', val)} onBlur={() => setEditingCell(null)} />
                             </div>
                             {!editingCell && (<a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(inst.city + inst.address)}`} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-medical-600 transition-colors p-1" title="在 Google Maps 開啟" onClick={(e) => e.stopPropagation()}><MapIcon className="w-3 h-3 opacity-50 hover:opacity-100" /></a>)}
                          </div>
                          {inst.phone && <div className="text-xs text-gray-400 mt-0.5"><Phone className="w-3 h-3 inline mr-1"/>{inst.phone}</div>}
                        </td>
                        <td className="px-4 py-3">
                            <div className="flex flex-col gap-1">
                                <span className="inline-flex">
                                    <EditableCell type="select" value={inst.zone} options={ZONES.map(z => ({ label: z, value: z }))} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'zone'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'zone' })} onChange={(val) => handleInlineUpdate(inst.id, 'zone', val)} onBlur={() => setEditingCell(null)} displayValue={<span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">{inst.zone}</span>} />
                                </span>
                                <span className="text-sm text-gray-600">
                                     <EditableCell type="select" value={inst.city} options={CITIES.filter(c => c.zone === inst.zone).map(c => ({ label: c.name, value: c.name }))} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'city'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'city' })} onChange={(val) => handleInlineUpdate(inst.id, 'city', val)} onBlur={() => setEditingCell(null)} />
                                </span>
                            </div>
                        </td>
                        <td className="px-4 py-3">
                           <EditableCell type="select" value={inst.type} options={availableTypes.map(t => ({ label: t, value: t }))} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'type'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'type' })} onChange={(val) => handleInlineUpdate(inst.id, 'type', val)} onBlur={() => setEditingCell(null)} displayValue={<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${inst.type === '醫學中心' ? 'bg-indigo-100 text-indigo-800' : inst.type === '區域醫院' ? 'bg-blue-100 text-blue-800' : inst.type === '地區醫院' ? 'bg-sky-100 text-sky-800' : inst.type.includes('診所') ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}`}>{inst.type}</span>} />
                        </td>
                         <td className="px-4 py-3">
                             <EditableCell type="select" value={inst.status} options={[{ label: '未進行', value: '未進行' },{ label: '跟進中', value: '跟進中' },{ label: '銷售中', value: '銷售中' }]} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'status'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'status' })} onChange={(val) => handleInlineUpdate(inst.id, 'status', val)} onBlur={() => setEditingCell(null)} displayValue={<span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${inst.status === '未進行' ? 'bg-gray-100 text-gray-600' : inst.status === '跟進中' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>{inst.status}</span>} />
                        </td>
                        <td className="px-4 py-3">
                             <EditableCell type="select" value={inst.distributorId || ''} options={[{ label: '未指派', value: '' },...distributors.map(d => ({ label: d.name, value: d.id }))]} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'distributorId'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'distributorId' })} onChange={(val) => handleInlineUpdate(inst.id, 'distributorId', val)} onBlur={() => setEditingCell(null)} displayValue={distributor ? (<div className="flex items-center text-sm text-medical-700 font-medium"><Users className="w-3 h-3 mr-1" />{distributor.name}</div>) : (<div className="flex items-center text-sm text-gray-400"><AlertCircle className="w-3 h-3 mr-1" />未指派</div>)} />
                        </td>
                        {/* New Sales Rep Column */}
                        <td className="px-4 py-3">
                             {isMyInstitution && inst.distributorId ? (
                                <EditableCell 
                                    type="select" 
                                    value={inst.salesRepId || ''} 
                                    options={repOptions} 
                                    isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'salesRepId'} 
                                    onStartEditing={() => setEditingCell({ id: inst.id, field: 'salesRepId' })} 
                                    onChange={(val) => handleInlineUpdate(inst.id, 'salesRepId', val)} 
                                    onBlur={() => setEditingCell(null)} 
                                    displayValue={inst.salesRepId ? <div className="text-sm text-gray-800">{displayRepName}</div> : <div className="text-sm text-gray-400 italic">未指派</div>} 
                                />
                             ) : (
                                <span className="text-gray-300">-</span>
                             )}
                        </td>
                        <td className="px-4 py-3">
                             <div className="flex flex-col text-sm">
                                 <EditableCell type="date" value={inst.assignmentDate || ''} isEditing={canEdit(inst) && editingCell?.id === inst.id && editingCell?.field === 'assignmentDate'} onStartEditing={() => setEditingCell({ id: inst.id, field: 'assignmentDate' })} onChange={(val) => handleInlineUpdate(inst.id, 'assignmentDate', val)} onBlur={() => setEditingCell(null)} displayValue={inst.assignmentDate || <span className="text-gray-300">-</span>} />
                                 {statusBadge}
                             </div>
                        </td>
                        {currentUser?.role === 'admin' && (
                          <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                              <button onClick={() => { setEditingInstitution(inst); setIsInstitutionModalOpen(true); }} className="p-1.5 text-gray-400 hover:text-medical-600 hover:bg-medical-50 rounded transition" title="編輯"><Edit2 className="w-4 h-4" /></button>
                              <button onClick={() => deleteInstitution(inst.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition" title="刪除"><Trash2 className="w-4 h-4" /></button>
                          </div>
                          </td>
                        )}
                    </tr>
                    );
                })}
                {sortedInstitutions.length === 0 && (
                    <tr><td colSpan={currentUser?.role === 'admin' ? 8 : 7} className="px-6 py-12 text-center text-gray-400">無符合條件的資料</td></tr>
                )}
                </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderAccounts = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-700">系統帳號管理</h3>
                <button onClick={() => { setEditingAccount(null); setIsAccountModalOpen(true); }} className="flex items-center space-x-2 bg-medical-600 text-white px-4 py-2 rounded-lg hover:bg-medical-700 transition"><Plus className="w-4 h-4" /><span>新增帳號</span></button>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm">
                        <tr>
                            <th className="px-6 py-4 font-medium">使用者名稱 (Display Name)</th>
                            <th className="px-6 py-4 font-medium">登入帳號</th>
                            <th className="px-6 py-4 font-medium">角色權限</th>
                            <th className="px-6 py-4 font-medium">綁定經銷商</th>
                            <th className="px-6 py-4 font-medium text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {accounts.map(acc => {
                            const distName = acc.distributorId ? distributors.find(d => d.id === acc.distributorId)?.name : '-';
                            return (
                                <tr key={acc.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-800">{acc.name}</td>
                                    <td className="px-6 py-4 text-gray-600 font-mono">{acc.username}</td>
                                    <td className="px-6 py-4"><span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${acc.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{acc.role === 'admin' ? '管理員' : '經銷商'}</span></td>
                                    <td className="px-6 py-4 text-gray-600">{distName || '無'}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => { setEditingAccount(acc); setIsAccountModalOpen(true); }} className="p-1.5 text-gray-400 hover:text-medical-600 hover:bg-medical-50 rounded transition" title="編輯"><Edit2 className="w-4 h-4" /></button>
                                            <button onClick={() => deleteAccount(acc.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition" title="刪除"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>

        {/* System Settings Section */}
        {currentUser?.role === 'admin' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                 <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-gray-400" />系統顯示設定</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">公司/系統主標題 (Main Title)</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none"
                            value={systemSettings.title}
                            onChange={(e) => setSystemSettings(prev => ({ ...prev, title: e.target.value }))}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">系統副標題 (Subtitle)</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none"
                            value={systemSettings.subtitle}
                            onChange={(e) => setSystemSettings(prev => ({ ...prev, subtitle: e.target.value }))}
                        />
                    </div>
                 </div>
                 <div className="mt-4 p-3 bg-blue-50 text-blue-700 text-sm rounded-lg flex items-center">
                    <Info className="w-4 h-4 mr-2" />
                    此設定將即時更新登入畫面及左側選單的標題。
                 </div>
            </div>
        )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-slate-900 text-white flex-shrink-0 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <div className="w-8 h-8 bg-medical-500 rounded-lg flex items-center justify-center"><Building2 className="w-5 h-5 text-white" /></div>{systemSettings.title}
          </h1>
          <p className="text-xs text-slate-400 mt-2">{systemSettings.subtitle}</p>
          <div className="mt-4 px-3 py-2 bg-slate-800 rounded-lg text-xs text-slate-300 flex items-center">
             <div className={`w-2 h-2 rounded-full mr-2 ${currentUser?.role === 'admin' ? 'bg-red-400' : 'bg-green-400'}`}></div>{currentUser?.name} ({currentUser?.role === 'admin' ? '管理員' : '經銷商'})
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-medical-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><LayoutDashboard className="w-5 h-5" /><span>營運全覽</span></button>
          <button onClick={() => setActiveTab('distributors')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'distributors' ? 'bg-medical-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Users className="w-5 h-5" /><span>經銷商管理</span></button>
          <button onClick={() => setActiveTab('institutions')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'institutions' ? 'bg-medical-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Stethoscope className="w-5 h-5" /><span>醫療機構管理</span></button>
          {currentUser.role === 'admin' && (
            <button onClick={() => setActiveTab('accounts')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors mt-4 border-t border-slate-800 pt-4 ${activeTab === 'accounts' ? 'bg-medical-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}><Shield className="w-5 h-5" /><span>帳號管理</span></button>
          )}
        </nav>
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button onClick={() => setIsExportModalOpen(true)} className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm transition-colors"><Download className="w-4 h-4" /><span>匯出篩選資料 (CSV)</span></button>
          {currentUser?.role === 'admin' && (
            <button onClick={() => setIsAutoAddModalOpen(true)} className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition-colors text-slate-300"><FileSpreadsheet className="w-4 h-4 text-yellow-400" /><span>匯入醫療院所</span></button>
          )}
          <button onClick={() => setCurrentUser(null)} className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-900/50 hover:bg-red-900 text-red-200 rounded-lg text-sm transition-colors mt-2"><LogOut className="w-4 h-4" /><span>登出系統</span></button>
        </div>
      </aside>

      <main className="flex-1 md:ml-64 p-8">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              {activeTab === 'dashboard' ? '營運全覽' : activeTab === 'distributors' ? '經銷商列表' : activeTab === 'accounts' ? '系統帳號列表' : '醫療機構列表'}
            </h2>
            {activeTab !== 'accounts' && (<p className="text-gray-500 text-sm mt-1">目前系統中有 {distributors.length} 家經銷商與 {institutions.length} 間醫療機構</p>)}
          </div>
          <div className="flex items-center gap-3">
             {currentUser.role === 'admin' && expiredInstitutions.length > 0 && (
                <button onClick={() => setIsReviewModalOpen(true)} className="relative p-2 bg-amber-100 text-amber-700 rounded-full hover:bg-amber-200 transition" title={`${expiredInstitutions.length} 筆需檢核`}><AlertCircle className="w-6 h-6" /><span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span></button>
             )}
             <div className="md:hidden"><button className="p-2 bg-white border rounded">Menu</button></div>
          </div>
        </header>

        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'distributors' && renderDistributors()}
        {activeTab === 'institutions' && renderInstitutions()}
        {activeTab === 'accounts' && renderAccounts()}

        <ExportPreviewModal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} allInstitutions={institutions} distributors={distributors} salesReps={salesReps} onConfirm={handleExportConfirm} />
        <ImportModal isOpen={isAutoAddModalOpen} onClose={() => setIsAutoAddModalOpen(false)} onAdd={handleAutoAdd} existingInstitutions={institutions} />
        <ReviewModal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} institutions={expiredInstitutions} distributors={distributors} currentUser={currentUser} onConfirm={handleReviewConfirm} onUnassign={handleReviewUnassign} />
        
        <Modal isOpen={isDistributorModalOpen} onClose={() => setIsDistributorModalOpen(false)} title={editingDistributor ? "編輯經銷商" : "新增經銷商"}>
          <form onSubmit={saveDistributor} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">經銷商名稱</label><input required name="name" defaultValue={editingDistributor?.name} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" placeholder="例: 永康醫療器材行" disabled={currentUser?.role !== 'admin'} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">區域</label><select name="zone" defaultValue={editingDistributor?.zone || Zone.NORTH} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" disabled={currentUser?.role !== 'admin'}>{ZONES.map(z => <option key={z} value={z}>{z}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">聯絡人</label><input required name="contactPerson" defaultValue={editingDistributor?.contactPerson} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" placeholder="王大明" disabled={currentUser?.role !== 'admin'} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">電話</label><input required name="phone" defaultValue={editingDistributor?.phone} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" placeholder="02-12345678" disabled={currentUser?.role !== 'admin'} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input required name="email" type="email" defaultValue={editingDistributor?.email} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" placeholder="contact@example.com" disabled={currentUser?.role !== 'admin'} /></div>
            </div>
            {currentUser?.role === 'admin' && (
              <div className="flex justify-end pt-4 gap-3">
                <button type="button" onClick={() => setIsDistributorModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                <button type="submit" className="px-4 py-2 bg-medical-600 text-white rounded-lg hover:bg-medical-700">儲存</button>
              </div>
            )}
          </form>
        </Modal>

        {/* Modal for Sales Rep Management (Small one) */}
        <Modal isOpen={isSalesRepModalOpen} onClose={() => setIsSalesRepModalOpen(false)} title={editingSalesRep ? "編輯業務資料" : "新增業務"}>
            <form onSubmit={saveSalesRep} className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">業務姓名</label><input required name="name" defaultValue={editingSalesRep?.name} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" placeholder="陳小明" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">聯絡電話</label><input required name="phone" defaultValue={editingSalesRep?.phone} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" placeholder="0912-345-678" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Email (選填)</label><input name="email" type="email" defaultValue={editingSalesRep?.email} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" placeholder="agent@example.com" /></div>
                <div className="flex justify-end pt-4 gap-3">
                    <button type="button" onClick={() => setIsSalesRepModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                    <button type="submit" className="px-4 py-2 bg-medical-600 text-white rounded-lg hover:bg-medical-700">儲存</button>
                </div>
            </form>
        </Modal>

        <Modal isOpen={isInstitutionModalOpen} onClose={() => setIsInstitutionModalOpen(false)} title={editingInstitution ? "編輯醫療機構" : "新增醫療機構"}>
          <form onSubmit={saveInstitution} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">機構名稱</label><input required name="name" defaultValue={editingInstitution?.name} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" placeholder="例: 臺大醫院" disabled={currentUser?.role !== 'admin'} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">區域</label><select name="zone" defaultValue={editingInstitution?.zone || Zone.NORTH} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" disabled={currentUser?.role !== 'admin'}>{ZONES.map(z => <option key={z} value={z}>{z}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">縣市</label><select name="city" defaultValue={editingInstitution?.city || CITIES[0].name} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" disabled={currentUser?.role !== 'admin'}>{CITIES.map(c => <option key={c.name} value={c.name}>{c.zone} - {c.name}</option>)}</select></div>
              <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">地址</label><input name="address" defaultValue={editingInstitution?.address} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" placeholder="例: 中正區中山南路7號" disabled={currentUser?.role !== 'admin'} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">類型</label><select name="type" defaultValue={editingInstitution?.type || '醫學中心'} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" disabled={currentUser?.role !== 'admin'}>{availableTypes.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">目前狀態</label><select name="status" defaultValue={editingInstitution?.status || '未進行'} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" disabled={currentUser?.role !== 'admin'}><option value="未進行">未進行</option><option value="跟進中">跟進中</option><option value="銷售中">銷售中</option></select></div>
              
              {/* Distributor and Sales Rep Logic */}
              <div className="col-span-2 grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">負責經銷商</label>
                      <select 
                        name="distributorId" 
                        defaultValue={editingInstitution?.distributorId || ''} 
                        className="w-full px-4 py-2 border rounded-lg outline-none bg-white" 
                        disabled={currentUser?.role !== 'admin'}
                        onChange={(e) => {
                            // Force re-render to update dependent sales rep dropdown (simple way for this snippet)
                            setEditingInstitution(prev => prev ? ({ ...prev, distributorId: e.target.value }) : null);
                        }}
                      >
                          <option value="">-- 未指派 --</option>
                          {distributors.map(d => (<option key={d.id} value={d.id}>{d.name} ({d.zone})</option>))}
                      </select>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">負責業務</label>
                      <select 
                        name="salesRepId" 
                        defaultValue={editingInstitution?.salesRepId || ''} 
                        className="w-full px-4 py-2 border rounded-lg outline-none bg-white" 
                        disabled={currentUser?.role !== 'admin' || !editingInstitution?.distributorId}
                      >
                          <option value="">-- 未指派 --</option>
                          {editingInstitution?.distributorId && salesReps.filter(r => r.distributorId === editingInstitution.distributorId).map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                          ))}
                      </select>
                  </div>
              </div>

              <div><label className="block text-sm font-medium text-gray-700 mb-1">指派日期</label><input type="date" name="assignmentDate" defaultValue={editingInstitution?.assignmentDate || ''} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" disabled={currentUser?.role !== 'admin'} /></div>
            </div>
            {currentUser?.role === 'admin' && (
              <div className="flex justify-end pt-4 gap-3">
                <button type="button" onClick={() => setIsInstitutionModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                <button type="submit" className="px-4 py-2 bg-medical-600 text-white rounded-lg hover:bg-medical-700">儲存</button>
              </div>
            )}
          </form>
        </Modal>

        <Modal isOpen={isAccountModalOpen} onClose={() => setIsAccountModalOpen(false)} title={editingAccount ? "編輯帳號" : "新增帳號"}>
          <form onSubmit={saveAccount} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">登入帳號 (Username)</label><input required name="username" defaultValue={editingAccount?.username} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" disabled={!!editingAccount} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">密碼</label><input required name="password" defaultValue={editingAccount?.password} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">角色權限</label><select name="role" defaultValue={editingAccount?.role || 'distributor'} className="w-full px-4 py-2 border rounded-lg outline-none bg-white" disabled={!!editingAccount} ><option value="admin">系統管理員 (Admin)</option><option value="distributor">經銷商 (Distributor)</option></select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">綁定經銷商 (若為經銷商角色)</label><select name="distributorId" defaultValue={editingAccount?.distributorId || ''} className="w-full px-4 py-2 border rounded-lg outline-none bg-white"><option value="">-- 無 / 僅管理員 --</option>{distributors.map(d => (<option key={d.id} value={d.id}>{d.name}</option>))}</select></div>
              <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">顯示名稱 (Display Name)</label><input required name="name" defaultValue={editingAccount?.name} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-medical-500 outline-none bg-white" placeholder="例: 陳經理" /><p className="text-xs text-gray-400 mt-1">若選擇經銷商，將優先使用經銷商名稱。</p></div>
            </div>
            <div className="flex justify-end pt-4 gap-3">
              <button type="button" onClick={() => setIsAccountModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
              <button type="submit" className="px-4 py-2 bg-medical-600 text-white rounded-lg hover:bg-medical-700">儲存</button>
            </div>
          </form>
        </Modal>

      </main>
    </div>
  );
}