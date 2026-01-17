
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  UserPlus, 
  Calendar, 
  Trash2,
  ArrowRight,
  ShieldAlert,
  History,
  Settings as SettingsIcon,
  Plus,
  X,
  UserX,
  FolderHeart,
  Phone,
  UserRound,
  IdCard,
  HeartPulse,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { Patient, Appointment } from '../types';

interface PatientListProps {
  patients: Patient[];
  appointments: Appointment[];
  onScheduleAppointment?: (patient: Patient) => void;
  onDeletePatient?: (id: string) => void;
  onUpdatePatient?: (patient: Patient) => void;
  onAddPatient?: (patient: Patient) => void;
  onAddAppointment?: (app: Appointment) => void;
  isDarkMode?: boolean;
  initialOpenAddModal?: boolean;
  onModalOpened?: () => void;
}

const TREATMENT_OPTIONS = [
  "حشو تجميلي",
  "حشو جذور",
  "خلع بسيط",
  "خلع جراحي",
  "تنظيف وتلميع",
  "تبييض أسنان",
  "زراعة أسنان",
  "تقويم أسنان",
  "جسر (Bridge)",
  "تاج (Crown)",
  "فينير (Veneers)",
  "علاج لثة",
  "فحص دوري"
];

const PatientList: React.FC<PatientListProps> = ({ 
  patients, 
  appointments, 
  onScheduleAppointment, 
  onDeletePatient, 
  onUpdatePatient, 
  onAddPatient,
  onAddAppointment,
  isDarkMode,
  initialOpenAddModal,
  onModalOpened
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'file' | 'visits'>('file');
  const [isPermanent, setIsPermanent] = useState(true);
  
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState(false);
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [isAddConditionModalOpen, setIsAddConditionModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [patientIdToDelete, setPatientIdToDelete] = useState<string | null>(null);
  
  const [activeTooth, setActiveTooth] = useState<number | null>(null);

  const [newCondition, setNewCondition] = useState({ type: 'حالة مزمنة', name: '' });
  const [newPatientData, setNewPatientData] = useState({
    name: '', phone: '', age: '', gender: 'ذكر' as 'ذكر' | 'أنثى'
  });

  const [newVisitData, setNewVisitData] = useState({
    treatment: TREATMENT_OPTIONS[0], cost: '', paid: '', notes: ''
  });

  useEffect(() => {
    if (selectedPatient) {
      const updated = patients.find(p => String(p.id) === String(selectedPatient.id));
      if (updated) setSelectedPatient(updated);
      else setSelectedPatient(null);
    }
  }, [patients]);

  useEffect(() => {
    if (initialOpenAddModal) {
      setIsAddPatientModalOpen(true);
      if (onModalOpened) onModalOpened();
    }
  }, [initialOpenAddModal, onModalOpened]);

  const filteredPatients = useMemo(() => {
    return patients.filter(p => 
      p.name.includes(searchTerm) || (p.phone && p.phone.includes(searchTerm))
    );
  }, [patients, searchTerm]);

  const formatCurrency = (val: number) => val.toLocaleString('en-US') + ' د.ع';

  const patientVisits = useMemo(() => {
    if (!selectedPatient) return [];
    return appointments.filter(a => String(a.patientId) === String(selectedPatient.id))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [selectedPatient, appointments]);

  const financialSummary = useMemo(() => {
    const total = patientVisits.reduce((acc, v) => acc + (v.cost || 0), 0);
    const paid = patientVisits.reduce((acc, v) => acc + (v.paidAmount || 0), 0);
    return { total, paid, remaining: total - paid };
  }, [patientVisits]);

  const treatedTeeth = useMemo(() => {
    if (!selectedPatient) return new Set<number>();
    const teeth = new Set<number>();
    selectedPatient.pastTreatments.forEach(t => {
      if (t.toothNumber) teeth.add(t.toothNumber);
    });
    patientVisits.forEach(v => {
      if (v.status === 'تم' && v.toothNumber) teeth.add(v.toothNumber);
    });
    return teeth;
  }, [selectedPatient, patientVisits]);

  const handleAddPatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPatient) return;
    const patient: Patient = {
      id: (Date.now() % 100000).toString(),
      name: newPatientData.name,
      phone: newPatientData.phone,
      age: parseInt(newPatientData.age) || 0,
      gender: newPatientData.gender,
      medicalHistory: [],
      chronicConditions: [],
      allergies: [],
      pastTreatments: [],
      lastVisit: new Date().toISOString().split('T')[0],
      lastVisitStatus: 'مؤكد'
    };
    onAddPatient(patient);
    setIsAddPatientModalOpen(false);
    setNewPatientData({ name: '', phone: '', age: '', gender: 'ذكر' });
  };

  const handleAddCondition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !onUpdatePatient || !newCondition.name.trim()) return;

    const updatedPatient = { ...selectedPatient };
    if (newCondition.type === 'حالة مزمنة') {
      updatedPatient.chronicConditions = [...(updatedPatient.chronicConditions || []), newCondition.name];
    } else {
      updatedPatient.allergies = [...(updatedPatient.allergies || []), newCondition.name];
    }

    onUpdatePatient(updatedPatient);
    setIsAddConditionModalOpen(false);
    setNewCondition({ type: 'حالة مزمنة', name: '' });
  };

  const handleToothClick = (num: number) => {
    setActiveTooth(num);
    setIsTreatmentModalOpen(true);
    setNewVisitData({ ...newVisitData, notes: `إجراء للسن رقم ${num}` });
  };

  const handleSaveVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !onAddAppointment || !onUpdatePatient) return;
    
    const toothNum = activeTooth || undefined;
    
    const newApp: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      treatment: newVisitData.treatment,
      doctorName: 'د. علي الكرخي',
      status: 'تم',
      cost: parseFloat(newVisitData.cost) || 0,
      paidAmount: parseFloat(newVisitData.paid) || 0,
      toothNumber: toothNum
    };
    
    onAddAppointment(newApp);

    const updatedPatient: Patient = {
      ...selectedPatient,
      pastTreatments: [
        ...selectedPatient.pastTreatments,
        {
          id: `pt-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          procedure: newVisitData.treatment,
          notes: newVisitData.notes,
          doctor: 'د. علي الكرخي',
          toothNumber: toothNum
        }
      ]
    };
    onUpdatePatient(updatedPatient);

    setIsTreatmentModalOpen(false);
    setActiveTooth(null);
    setNewVisitData({ treatment: TREATMENT_OPTIONS[0], cost: '', paid: '', notes: '' });
  };

  const confirmDelete = (id: string) => {
    setPatientIdToDelete(id);
    setIsDeleteConfirmOpen(true);
  };

  const executeDelete = () => {
    if (patientIdToDelete && onDeletePatient) {
      onDeletePatient(patientIdToDelete);
      setIsDeleteConfirmOpen(false);
      setPatientIdToDelete(null);
      if (selectedPatient && selectedPatient.id === patientIdToDelete) {
        setSelectedPatient(null);
      }
    }
  };

  const renderToothChart = () => {
    const adultUpper = [[18, 17, 16, 15, 14, 13, 12, 11], [21, 22, 23, 24, 25, 26, 27, 28]];
    const adultLower = [[48, 47, 46, 45, 44, 43, 42, 41], [31, 32, 33, 34, 35, 36, 37, 38]];
    const currentUpper = isPermanent ? adultUpper : adultUpper.map(s => s.slice(0, 5));
    const currentLower = isPermanent ? adultLower : adultLower.map(s => s.slice(0, 5));

    return (
      <div className="space-y-12 py-4 lg:py-8 overflow-x-auto no-scrollbar">
        <div className="flex flex-col items-center gap-4 min-w-[600px]">
          <div className="flex justify-center gap-4 w-full">
            {currentUpper.map((side, sIdx) => (
              <div key={`u-${sIdx}`} className="flex gap-1.5 lg:gap-2">
                {side.map(t => (
                  <button 
                    key={t}
                    type="button" 
                    onClick={() => handleToothClick(t)} 
                    className={`w-9 h-11 lg:w-10 lg:h-12 flex flex-col items-center justify-center border-2 rounded-t-xl transition-all shadow-sm ${
                      treatedTeeth.has(t) 
                      ? 'bg-blue-600 border-blue-400 text-white shadow-lg' 
                      : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-400 hover:border-teal-300'
                    }`}
                  >
                    <span className="text-[9px] lg:text-[10px] font-black">{t}</span>
                    <div className={`w-3 h-3 lg:w-4 lg:h-4 rounded-full border border-current mt-1 ${treatedTeeth.has(t) ? 'bg-white/30' : ''}`}></div>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">الفك العلوي</p>
        </div>
        <div className="h-px bg-slate-100 dark:bg-slate-700 w-full relative min-w-[600px]">
           <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-800 px-4 text-[8px] font-bold text-slate-300">خط الإطباق</div>
        </div>
        <div className="flex flex-col items-center gap-4 min-w-[600px]">
          <div className="flex justify-center gap-4 w-full">
            {currentLower.map((side, sIdx) => (
              <div key={`l-${sIdx}`} className="flex gap-1.5 lg:gap-2">
                {side.map(t => (
                  <button 
                    key={t}
                    type="button" 
                    onClick={() => handleToothClick(t)} 
                    className={`w-9 h-11 lg:w-10 lg:h-12 flex flex-col items-center justify-center border-2 rounded-b-xl transition-all shadow-sm ${
                      treatedTeeth.has(t) 
                      ? 'bg-blue-600 border-blue-400 text-white shadow-lg' 
                      : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-400 hover:border-teal-300'
                    }`}
                  >
                    <div className={`w-3 h-3 lg:w-4 lg:h-4 rounded-full border border-current mb-1 ${treatedTeeth.has(t) ? 'bg-white/30' : ''}`}></div>
                    <span className="text-[9px] lg:text-[10px] font-black">{t}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">الفك السفلي</p>
        </div>
      </div>
    );
  };

  if (selectedPatient) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500" dir="rtl">
        {/* Profile Header */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 lg:gap-8 w-full md:w-auto">
            <div className="flex items-center gap-4">
              <button onClick={() => setSelectedPatient(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
                <ArrowRight className="w-6 h-6" />
              </button>
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl lg:text-2xl font-bold truncate max-w-[150px] md:max-w-none">{selectedPatient.name}</h2>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${selectedPatient.gender === 'ذكر' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'}`}>{selectedPatient.gender}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <IdCard className="w-3.5 h-3.5 text-teal-600" />
                  <p className="text-xs lg:text-sm text-teal-600 font-bold">ملف رقم #{10000 + parseInt(selectedPatient.id)}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-full md:w-auto overflow-x-auto">
              <button onClick={() => setActiveProfileTab('file')} className={`flex-1 md:flex-none px-4 lg:px-6 py-2 rounded-xl text-xs lg:text-sm font-bold whitespace-nowrap ${activeProfileTab === 'file' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400'}`}>الملف الطبي</button>
              <button onClick={() => setActiveProfileTab('visits')} className={`flex-1 md:flex-none px-4 lg:px-6 py-2 rounded-xl text-xs lg:text-sm font-bold whitespace-nowrap ${activeProfileTab === 'visits' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400'}`}>الزيارات</button>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
             <button onClick={() => confirmDelete(selectedPatient.id)} className="flex items-center gap-2 px-3 py-2 text-red-500 hover:bg-red-50 rounded-xl transition-all border border-red-100 font-bold text-xs lg:text-sm">
                <UserX className="w-4 h-4" />
                <span>حذف المريض</span>
             </button>
          </div>
        </div>

        {activeProfileTab === 'file' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
               <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <button 
                      onClick={() => setIsAddConditionModalOpen(true)}
                      className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <h3 className="text-lg font-bold flex items-center gap-2">التنبيهات <ShieldAlert className="text-red-500 w-5 h-5" /></h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] text-slate-400 font-black mb-2 uppercase tracking-widest text-right">الحالات المزمنة</p>
                      <div className="flex flex-wrap justify-end gap-2">
                        {selectedPatient.chronicConditions?.map((c, i) => <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold">{c}</span>)}
                        {(!selectedPatient.chronicConditions || selectedPatient.chronicConditions.length === 0) && <p className="text-slate-300 text-[10px] font-bold">لا يوجد</p>}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-50 dark:border-slate-700">
                      <p className="text-[10px] text-slate-400 font-black mb-2 uppercase tracking-widest text-right">الحساسية</p>
                      <div className="flex flex-wrap justify-end gap-2">
                        {selectedPatient.allergies.map((a, i) => <span key={i} className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-bold">{a}</span>)}
                        {selectedPatient.allergies.length === 0 && <p className="text-slate-300 text-[10px] font-bold">لا يوجد</p>}
                      </div>
                    </div>
                  </div>
               </div>
               
               <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
                  <h3 className="text-lg font-bold mb-4 flex items-center justify-end gap-2">التواصل <Phone className="text-blue-500 w-5 h-5" /></h3>
                  <div className="space-y-3 text-right">
                    <div className="flex items-center justify-between">
                       <span className="text-sm font-bold font-mono tracking-tighter">{selectedPatient.phone || '-'}</span>
                       <span className="text-[10px] text-slate-400 uppercase font-bold">رقم الهاتف</span>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="text-sm font-bold">{selectedPatient.age} سنة</span>
                       <span className="text-[10px] text-slate-400 uppercase font-bold">العمر</span>
                    </div>
                  </div>
               </div>
            </div>

            <div className="lg:col-span-8 p-6 lg:p-8 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm order-1 lg:order-2">
               <h3 className="text-xl font-bold mb-6 flex items-center justify-end gap-2">سجل العلاجات <History className="text-indigo-500" /></h3>
               <div className="space-y-4 max-h-[500px] overflow-y-auto no-scrollbar">
                  {selectedPatient.pastTreatments.map(t => (
                    <div key={t.id} className="p-4 lg:p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700 text-right group hover:border-teal-300 transition-all">
                       <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-slate-400 font-mono">{t.date}</span>
                          <p className="font-black text-sm lg:text-base text-slate-800 dark:text-white flex items-center gap-2">
                            {t.toothNumber && <span className="w-5 h-5 bg-teal-600 text-white rounded-md flex items-center justify-center text-[10px]">#{t.toothNumber}</span>}
                            {t.procedure}
                          </p>
                       </div>
                       <p className="text-xs lg:text-sm text-slate-500">{t.notes}</p>
                    </div>
                  ))}
                  {selectedPatient.pastTreatments.length === 0 && <div className="text-center py-10 text-slate-400">لا توجد سجلات</div>}
               </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border text-center border-slate-100"><p className="text-[10px] text-slate-400 font-bold mb-1">المبلغ الكلي</p><p className="text-xl font-black">{formatCurrency(financialSummary.total)}</p></div>
              <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border text-center border-slate-100"><p className="text-[10px] text-slate-400 font-bold mb-1">المدفوع</p><p className="text-xl font-black text-emerald-500">{formatCurrency(financialSummary.paid)}</p></div>
              <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border text-center border-slate-100"><p className="text-[10px] text-slate-400 font-bold mb-1">المتبقي</p><p className="text-xl font-black text-red-500">{formatCurrency(financialSummary.remaining)}</p></div>
            </div>
            
            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
               <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                  <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-xl w-full sm:w-auto">
                    <button onClick={() => setIsPermanent(false)} className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${!isPermanent ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400'}`}>لبنية</button>
                    <button onClick={() => setIsPermanent(true)} className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${isPermanent ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400'}`}>دائمة</button>
                  </div>
                  <h3 className="text-lg lg:text-xl font-bold flex items-center gap-2">خريطة الأسنان <Activity className="text-teal-500 w-5 h-5" /></h3>
               </div>
               
               {renderToothChart()}
               
               <div className="mt-8 border-t pt-8">
                  <h4 className="text-lg font-bold mb-4 text-right">سجل المواعيد والحسابات</h4>
                  <div className="overflow-x-auto -mx-6 px-6 no-scrollbar">
                    <table className="w-full text-right border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b text-slate-400 text-[10px] uppercase font-bold text-right">
                          <th className="pb-4">التاريخ</th>
                          <th className="pb-4">السن</th>
                          <th className="pb-4">العلاج</th>
                          <th className="pb-4">المبلغ</th>
                          <th className="pb-4">المدفوع</th>
                          <th className="pb-4 text-left">الإجراء</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y text-sm">
                        {patientVisits.map(v => (
                          <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                            <td className="py-4 font-mono text-xs">{v.date}</td>
                            <td className="py-4 font-bold text-slate-400 text-xs">#{v.toothNumber || '-'}</td>
                            <td className="py-4 font-bold text-teal-600 text-xs">{v.treatment}</td>
                            <td className="py-4 font-bold text-xs">{v.cost}</td>
                            <td className="py-4 text-emerald-500 font-bold text-xs">{v.paidAmount}</td>
                            <td className="py-4 text-left"><button className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* Modal Fix for Mobile (95% width) */}
        {isAddConditionModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-[95%] max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95">
               <header className="bg-emerald-600 p-5 lg:p-6 text-white flex items-center justify-between">
                  <h3 className="text-lg font-bold flex items-center gap-2">إضافة سجل</h3>
                  <button onClick={() => setIsAddConditionModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl"><X className="w-5 h-5" /></button>
               </header>
               <form onSubmit={handleAddCondition} className="p-6 lg:p-8 space-y-4 text-right">
                  <div className="space-y-1">
                    <label className="text-xs font-bold">اسم الحالة</label>
                    <input type="text" required placeholder="سكري، بنسلين..." className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right font-bold" value={newCondition.name} onChange={e => setNewCondition({...newCondition, name: e.target.value})} />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-3.5 rounded-2xl font-bold shadow-lg">إضافة</button>
               </form>
            </div>
          </div>
        )}

        {/* Delete Confirm Modal Fix for Mobile */}
        {isDeleteConfirmOpen && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-[95%] max-w-sm rounded-3xl shadow-2xl p-6 lg:p-8 text-center">
               <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8" />
               </div>
               <h3 className="text-xl font-black mb-2">تأكيد الحذف</h3>
               <p className="text-xs lg:text-sm text-slate-500 mb-6 leading-relaxed">أنت على وشك حذف سجل المريض نهائياً بكافة بياناته.</p>
               <div className="flex gap-3">
                  <button onClick={executeDelete} className="flex-1 bg-red-600 text-white py-3 rounded-2xl font-bold text-xs lg:text-sm shadow-lg shadow-red-100">نعم، احذف</button>
                  <button onClick={() => setIsDeleteConfirmOpen(false)} className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 py-3 rounded-2xl font-bold text-xs lg:text-sm">تراجع</button>
               </div>
            </div>
          </div>
        )}

        {/* Treatment Modal Fix for Mobile */}
        {isTreatmentModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-[95%] max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar">
               <header className="bg-teal-600 p-5 lg:p-6 text-white flex items-center justify-between sticky top-0 z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-xl flex items-center justify-center font-black text-xs lg:text-base">{activeTooth}</div>
                    <h3 className="text-lg lg:text-xl font-bold">إضافة إجراء</h3>
                  </div>
                  <button onClick={() => setIsTreatmentModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl"><X className="w-5 h-5" /></button>
               </header>
               <form onSubmit={handleSaveVisit} className="p-6 lg:p-8 space-y-4">
                  <div className="space-y-1 text-right">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">نوع العلاج</label>
                    <select required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right font-bold text-sm" value={newVisitData.treatment} onChange={e => setNewVisitData({...newVisitData, treatment: e.target.value})}>
                      {TREATMENT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3 lg:gap-4">
                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold">المبلغ (د.ع)</label>
                      <input type="number" required placeholder="0" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-2.5 px-4 text-right text-sm" value={newVisitData.cost} onChange={e => setNewVisitData({...newVisitData, cost: e.target.value})} />
                    </div>
                    <div className="space-y-1 text-right">
                      <label className="text-xs font-bold">المدفوع (د.ع)</label>
                      <input type="number" required placeholder="0" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-2.5 px-4 text-right text-sm" value={newVisitData.paid} onChange={e => setNewVisitData({...newVisitData, paid: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-1 text-right">
                    <label className="text-xs font-bold">ملاحظات</label>
                    <textarea className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right h-20 text-sm" value={newVisitData.notes} onChange={e => setNewVisitData({...newVisitData, notes: e.target.value})} />
                  </div>
                  <button type="submit" className="w-full bg-teal-600 text-white py-3.5 rounded-2xl font-bold shadow-lg text-sm">حفظ السجل</button>
               </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className="text-2xl lg:text-3xl font-black text-slate-800 dark:text-white text-right w-full sm:w-auto">سجل المرضى</h1>
        <button onClick={() => setIsAddPatientModalOpen(true)} className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition-all shadow-md active:scale-95 font-bold text-sm w-full sm:w-auto justify-center">
          <span>إضافة مريض</span>
          <UserPlus className="w-5 h-5" />
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="p-4 lg:p-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
            <input type="text" placeholder="بحث باسم المريض..." className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 outline-none text-right text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <h2 className="text-base lg:text-lg font-bold text-slate-700 dark:text-slate-200">المرضى المسجلون ({filteredPatients.length})</h2>
        </div>

        <div className="p-4 lg:p-8 pt-0 overflow-x-auto no-scrollbar">
          <table className="w-full text-right border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-50 dark:border-slate-700 text-slate-400 text-[10px] lg:text-xs font-bold uppercase tracking-wider">
                <th className="px-4 py-4">المريض</th>
                <th className="px-4 py-4 text-left">الهاتف</th>
                <th className="px-4 py-4 text-left">الملف</th>
                <th className="px-4 py-4 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {filteredPatients.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-all group">
                  <td className="px-4 py-5 lg:py-6">
                    <div className="flex items-center justify-start gap-3">
                      <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-sm ${p.gender === 'ذكر' ? 'bg-blue-50 text-blue-500' : 'bg-pink-50 text-pink-500'}`}>
                        <UserRound className="w-5 h-5 lg:w-6 lg:h-6" />
                      </div>
                      <div className="text-right min-w-0">
                        <span className="font-black text-slate-800 dark:text-white text-sm lg:text-base block truncate max-w-[120px]">{p.name}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                           <IdCard className="w-3 h-3 text-teal-600" />
                           <span className="text-[9px] font-bold text-teal-600">#{10000 + parseInt(p.id)}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-5 lg:py-6 text-left">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <span className="text-xs lg:text-sm font-bold font-mono tracking-tighter">{p.phone || '-'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-5 lg:py-6 text-left">
                    <button 
                      onClick={() => setSelectedPatient(p)} 
                      className="group/btn relative flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 lg:px-5 py-2 rounded-xl text-[10px] lg:text-xs font-bold hover:shadow-lg active:scale-95 transition-all"
                    >
                      <span className="hidden sm:inline">عرض الملف</span>
                      <FolderHeart className="w-4 h-4" />
                    </button>
                  </td>
                  <td className="px-4 py-5 lg:py-6 text-left">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => confirmDelete(p.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-xl transition-all" title="حذف">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isAddPatientModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-[95%] max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95">
             <header className="bg-teal-600 p-5 lg:p-6 text-white flex items-center justify-between">
                <h3 className="text-lg font-bold flex items-center gap-2">إضافة مريض جديد</h3>
                <button onClick={() => setIsAddPatientModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl"><X className="w-5 h-5" /></button>
             </header>
             <form onSubmit={handleAddPatientSubmit} className="p-6 lg:p-8 space-y-4 text-right">
                <div className="space-y-1">
                  <label className="text-xs font-bold dark:text-slate-300">الاسم الكامل</label>
                  <input type="text" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right outline-none font-bold text-sm" value={newPatientData.name} onChange={e => setNewPatientData({...newPatientData, name: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold dark:text-slate-300">الهاتف</label>
                  <input type="tel" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right outline-none font-mono text-sm" value={newPatientData.phone} onChange={e => setNewPatientData({...newPatientData, phone: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1"><label className="text-xs font-bold">العمر</label><input type="number" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right text-sm" value={newPatientData.age} onChange={e => setNewPatientData({...newPatientData, age: e.target.value})} /></div>
                  <div className="space-y-1"><label className="text-xs font-bold">الجنس</label><select className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right font-bold text-sm" value={newPatientData.gender} onChange={e => setNewPatientData({...newPatientData, gender: e.target.value as any})}><option value="ذكر">ذكر</option><option value="أنثى">أنثى</option></select></div>
                </div>
                <button type="submit" className="w-full bg-teal-600 text-white py-3.5 rounded-2xl font-bold shadow-lg hover:bg-teal-700 active:scale-95 transition-all mt-4 text-sm">حفظ وإضافة</button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientList;
