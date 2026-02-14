
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  UserPlus, 
  Trash2,
  X,
  UserRound,
  Plus,
  FolderOpen,
  CalendarPlus,
  ChevronLeft,
  Printer,
  FileText,
  CreditCard,
  MousePointer2,
  Edit3,
  AlertTriangle,
  UserX,
  Activity,
  Stethoscope,
  Pill,
  History,
  Save
} from 'lucide-react';
import { Patient, Appointment, Transaction } from '../types';

interface PatientListProps {
  patients: Patient[];
  appointments: Appointment[];
  onScheduleAppointment?: (patient: Patient) => void;
  onDeletePatient?: (id: string) => void;
  onUpdatePatient?: (patient: Patient) => void;
  onAddPatient?: (patient: Patient) => void;
  onAddTransaction?: (tx: Transaction) => void;
  onDeleteTransaction?: (txId: string) => void;
  isDarkMode?: boolean;
  initialOpenAddModal?: boolean;
  onModalOpened?: () => void;
  doctorName: string;
  initialSelectedPatientId?: string;
  onClearPreselectedProfile?: () => void;
}

const TREATMENT_CATEGORIES = [
  { name: "زراعة", color: "bg-cyan-400", dot: "#22D3EE" },
  { name: "تقويم", color: "bg-pink-500", dot: "#EC4899" },
  { name: "تنظيف", color: "bg-teal-400", dot: "#2DD4BF" },
  { name: "علاج عصب", color: "bg-purple-600", dot: "#9333EA" },
  { name: "خلع", color: "bg-red-600", dot: "#DC2626" },
  { name: "تاج", color: "bg-orange-500", dot: "#F97316" },
  { name: "حشوة", color: "bg-blue-500", dot: "#3B82F6" },
];

const CHRONIC_DISEASES_LIST = [
  "السكري", "ضغط الدم", "الربو", "أمراض القلب", "التهاب الكبد الفيروسي",
  "الحساسية الدوائية", "فوبيا الأسنان", "الصرع", "فقر الدم", "الغدة الدرقية"
];

const DENTAL_HISTORY_LIST = [
  "خلع سابق", "علاج عصب سابق", "تقويم سابق", "حشوات تجميلية",
  "نزيف اللثة المتكرر", "صرير الأسنان (Bruxism)"
];

const PatientList: React.FC<PatientListProps> = ({ 
  patients, 
  appointments, 
  onScheduleAppointment, 
  onDeletePatient, 
  onUpdatePatient, 
  onAddPatient,
  onAddTransaction,
  onDeleteTransaction,
  isDarkMode,
  initialOpenAddModal,
  onModalOpened,
  doctorName,
  initialSelectedPatientId,
  onClearPreselectedProfile
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'file' | 'visits'>('visits');
  const [isPermanent, setIsPermanent] = useState(true);
  
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState(false);
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [isSavingMedical, setIsSavingMedical] = useState(false);
  
  const [patientWithOptions, setPatientWithOptions] = useState<Patient | null>(null);
  const [selectedTeeth, setSelectedTeeth] = useState<number[]>([]);
  
  const [editedMedicalHistory, setEditedMedicalHistory] = useState<string[]>([]);
  const [editedChronicConditions, setEditedChronicConditions] = useState<string[]>([]);
  const [editedPastDentalHistory, setEditedPastDentalHistory] = useState<string[]>([]);

  const [newPatientData, setNewPatientData] = useState({
    name: '', phone: '', age: '', gender: 'ذكر' as 'ذكر' | 'أنثى'
  });

  const [newVisitData, setNewVisitData] = useState({
    treatment: TREATMENT_CATEGORIES[0].name, 
    cost: '', 
    paid: '', 
    notes: '',
    remaining: 0
  });

  useEffect(() => {
    if (initialSelectedPatientId) {
      const patient = patients.find(p => p.id === initialSelectedPatientId);
      if (patient) setSelectedPatient(patient);
      onClearPreselectedProfile?.();
    }
  }, [initialSelectedPatientId, patients]);

  useEffect(() => {
    const cost = parseFloat(newVisitData.cost) || 0;
    const paid = parseFloat(newVisitData.paid) || 0;
    setNewVisitData(prev => ({ ...prev, remaining: cost - paid }));
  }, [newVisitData.cost, newVisitData.paid]);

  useEffect(() => {
    if (initialOpenAddModal) {
       setIsAddPatientModalOpen(true);
       onModalOpened?.();
    }
  }, [initialOpenAddModal]);

  useEffect(() => {
    if (selectedPatient) {
      setEditedMedicalHistory(selectedPatient.medicalHistory || []);
      setEditedChronicConditions(selectedPatient.chronicConditions || []);
      setEditedPastDentalHistory(selectedPatient.pastDentalHistory || []);
    }
  }, [selectedPatient]);

  const filteredPatients = useMemo(() => {
    return patients.filter(p => 
      p.name.includes(searchTerm) || (p.phone && p.phone.includes(searchTerm))
    );
  }, [patients, searchTerm]);

  const toothStyleMap = useMemo(() => {
    const map = new Map<number, { color: string }>();
    if (!selectedPatient) return map;
    selectedPatient.pastTreatments.forEach(t => {
      const teeth = t.teethNumbers || (t.toothNumber ? [t.toothNumber] : []);
      const category = TREATMENT_CATEGORIES.find(c => t.procedure.includes(c.name));
      if (category) {
        teeth.forEach(num => map.set(num, { color: category.color }));
      }
    });
    return map;
  }, [selectedPatient]);

  const financialSummary = useMemo(() => {
    if (!selectedPatient) return { total: 0, paid: 0, remaining: 0 };
    return selectedPatient.pastTreatments.reduce((acc, t) => ({
      total: acc.total + (t.totalAmount || 0),
      paid: acc.paid + (t.paidAmount || 0),
      remaining: acc.remaining + (t.remainingAmount || 0)
    }), { total: 0, paid: 0, remaining: 0 });
  }, [selectedPatient]);

  const handleToothClick = (num: number) => {
    setSelectedTeeth(prev => 
      prev.includes(num) ? prev.filter(t => t !== num) : [...prev, num]
    );
  };

  const handleSaveMedicalFile = async () => {
    if (!selectedPatient || !onUpdatePatient) return;
    setIsSavingMedical(true);
    const updatedPatient: Patient = {
      ...selectedPatient,
      medicalHistory: editedMedicalHistory,
      chronicConditions: editedChronicConditions,
      pastDentalHistory: editedPastDentalHistory
    };
    await onUpdatePatient(updatedPatient);
    setIsSavingMedical(false);
  };

  const toggleItemInList = (item: string, list: string[], setter: (val: string[]) => void) => {
    if (list.includes(item)) {
      setter(list.filter(i => i !== item));
    } else {
      setter([...list, item]);
    }
  };

  const renderToothChart = () => {
    const adultUpperLeft = [18, 17, 16, 15, 14, 13, 12, 11];
    const adultUpperRight = [21, 22, 23, 24, 25, 26, 27, 28];
    const adultLowerLeft = [48, 47, 46, 45, 44, 43, 42, 41];
    const adultLowerRight = [31, 32, 33, 34, 35, 36, 37, 38];

    const currentUL = isPermanent ? adultUpperLeft : adultUpperLeft.slice(-5);
    const currentUR = isPermanent ? adultUpperRight : adultUpperRight.slice(0, 5);
    const currentLL = isPermanent ? adultLowerLeft : adultLowerLeft.slice(-5);
    const currentLR = isPermanent ? adultLowerRight : adultLowerRight.slice(0, 5);

    const Tooth = ({ num, pos }: { num: number, pos: 'top' | 'bottom', key?: React.Key }) => {
      const isSelected = selectedTeeth.includes(num);
      const style = toothStyleMap.get(num);
      return (
        <button 
          type="button" 
          onClick={() => handleToothClick(num)}
          className={`relative group flex flex-col items-center justify-center w-8 h-12 lg:w-10 lg:h-16 transition-all rounded-md ${
            isSelected 
            ? 'bg-blue-50 dark:bg-blue-600/20 border-2 border-blue-400 dark:border-blue-400 scale-110 z-10' 
            : style 
              ? `${style.color} border border-white/20 text-white shadow-lg`
              : `${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-500 hover:border-teal-500' : 'bg-slate-100 border-slate-200 text-slate-400 hover:border-teal-300'}`
          } ${pos === 'top' ? 'rounded-t-2xl' : 'rounded-b-2xl'}`}
        >
          {pos === 'bottom' && <div className="w-4 h-6 mb-1 border-x border-t border-current opacity-30 rounded-t-lg" />}
          <span className={`text-[9px] font-black ${isSelected ? 'text-blue-600 dark:text-blue-300' : ''}`}>{num}</span>
          {pos === 'top' && <div className="w-4 h-6 mt-1 border-x border-b border-current opacity-30 rounded-b-lg" />}
        </button>
      );
    };

    return (
      <div className={`${isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50'} rounded-3xl border ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} p-6 lg:p-8 transition-colors`}>
        <div className="flex items-center justify-between mb-8">
           <div className="flex gap-2 bg-slate-200/50 dark:bg-slate-800 p-1 rounded-xl">
              <button onClick={() => setIsPermanent(false)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${!isPermanent ? 'bg-white dark:bg-slate-700 shadow-sm text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>أسنان لبنية</button>
              <button onClick={() => setIsPermanent(true)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${isPermanent ? 'bg-white dark:bg-slate-700 shadow-sm text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>أسنان دائمة</button>
           </div>
           <div className="flex items-center gap-3">
              <span className={`text-[10px] ${isDarkMode ? 'bg-teal-900/30 text-teal-400' : 'bg-teal-50 text-teal-600'} px-3 py-1 rounded-full font-bold`}>{selectedPatient?.pastTreatments.length} علاج مسجل</span>
              <button className={`flex items-center gap-1.5 ${isDarkMode ? 'text-slate-500 hover:text-teal-400' : 'text-slate-500 hover:text-teal-600'} text-xs font-bold transition-colors`}>
                <MousePointer2 className="w-3.5 h-3.5" />
                تحديد متعدد
              </button>
           </div>
        </div>

        <div className="space-y-12 overflow-x-auto no-scrollbar py-4">
           <div className="flex flex-col items-center gap-4 min-w-[700px]">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">الفك العلوي</p>
              <div className="flex items-center justify-center gap-8 w-full relative">
                 <span className="absolute right-0 text-[10px] font-bold text-slate-300 dark:text-slate-700">يمين</span>
                 <div className="flex gap-2">
                   {currentUL.map(n => <Tooth key={n} num={n} pos="top" />)}
                 </div>
                 <div className={`w-px h-12 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
                 <div className="flex gap-2">
                   {currentUR.map(n => <Tooth key={n} num={n} pos="top" />)}
                 </div>
                 <span className="absolute left-0 text-[10px] font-bold text-slate-300 dark:text-slate-700">يسار</span>
              </div>
           </div>

           <div className="flex flex-col items-center gap-2 relative">
             <div className={`w-full h-px ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
             <span className={`text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase ${isDarkMode ? 'bg-slate-900' : 'bg-white'} px-4 absolute top-1/2 -translate-y-1/2`}>خط الإطباق</span>
           </div>

           <div className="flex flex-col items-center gap-4 min-w-[700px]">
              <div className="flex items-center justify-center gap-8 w-full relative">
                 <span className="absolute right-0 text-[10px] font-bold text-slate-300 dark:text-slate-700">يمين</span>
                 <div className="flex gap-2">
                   {currentLL.map(n => <Tooth key={n} num={n} pos="bottom" />)}
                 </div>
                 <div className={`w-px h-12 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />
                 <div className="flex gap-2">
                   {currentLR.map(n => <Tooth key={n} num={n} pos="bottom" />)}
                 </div>
                 <span className="absolute left-0 text-[10px] font-bold text-slate-300 dark:text-slate-700">يسار</span>
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">الفك السفلي</p>
           </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
          {TREATMENT_CATEGORIES.map(cat => (
            <div key={cat.name} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.dot }} />
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{cat.name}</span>
            </div>
          ))}
        </div>

        {selectedTeeth.length > 0 && (
           <div className="mt-8 flex justify-center animate-in zoom-in duration-300">
             <button 
               onClick={() => setIsTreatmentModalOpen(true)}
               className="bg-[#119484] text-white px-10 py-3 rounded-full font-black shadow-xl hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
             >
               <Plus className="w-5 h-5" />
               <span>تسجيل علاج للأسنان المختارة</span>
             </button>
           </div>
        )}
      </div>
    );
  };

  const handleSaveVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !onUpdatePatient || selectedTeeth.length === 0) return;
    const visitDate = new Date().toISOString().split('T')[0];
    const costVal = parseFloat(newVisitData.cost) || 0;
    const paidVal = parseFloat(newVisitData.paid) || 0;
    const transactionId = `tx-treat-${Date.now()}`;

    // Ensure Transaction is added to global billing
    if (paidVal > 0 && onAddTransaction) {
      onAddTransaction({ 
        id: transactionId, 
        patientId: selectedPatient.id, 
        patientName: selectedPatient.name, 
        amount: paidVal, 
        date: visitDate, 
        type: 'دفع', 
        method: 'نقدي', 
        note: `علاج: ${newVisitData.treatment}` 
      });
    }

    const updatedPatient: Patient = {
      ...selectedPatient,
      pastTreatments: [...selectedPatient.pastTreatments, { 
        id: `pt-${Date.now()}`, 
        date: visitDate, 
        procedure: newVisitData.treatment, 
        notes: newVisitData.notes, 
        doctor: doctorName, 
        teethNumbers: [...selectedTeeth], 
        totalAmount: costVal, 
        paidAmount: paidVal, 
        remainingAmount: costVal - paidVal, 
        transactionId 
      }]
    };

    onUpdatePatient(updatedPatient);
    setIsTreatmentModalOpen(false);
    setSelectedTeeth([]);
    setNewVisitData({ treatment: TREATMENT_CATEGORIES[0].name, cost: '', paid: '', notes: '', remaining: 0 });
  };

  const handleAddPatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPatient) return;
    onAddPatient({ id: Math.random().toString(36).substr(2, 9), name: newPatientData.name, phone: newPatientData.phone, age: parseInt(newPatientData.age) || 0, gender: newPatientData.gender, medicalHistory: [], chronicConditions: [], allergies: [], pastTreatments: [], lastVisitStatus: 'انتظار' });
    setIsAddPatientModalOpen(false);
    setNewPatientData({ name: '', phone: '', age: '', gender: 'ذكر' });
  };

  const initiateDelete = (p: Patient) => {
    setPatientToDelete(p);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (patientToDelete && onDeletePatient) {
      onDeletePatient(patientToDelete.id);
      setIsDeleteConfirmOpen(false);
      setPatientToDelete(null);
      setPatientWithOptions(null);
      if (selectedPatient?.id === patientToDelete.id) {
        setSelectedPatient(null);
      }
    }
  };

  if (selectedPatient) {
    return (
      <div className={`space-y-6 animate-in fade-in duration-500 font-['Tajawal'] ${isDarkMode ? 'dark' : ''}`} dir="rtl">
        <div className="flex flex-col items-center justify-center space-y-4 mb-8">
           <div className={`flex items-center gap-1 p-1 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} rounded-xl border shadow-sm`}>
              <button onClick={() => setActiveProfileTab('visits')} className={`px-8 py-2.5 rounded-lg text-sm font-black transition-all ${activeProfileTab === 'visits' ? 'bg-[#119484]/10 text-[#119484]' : 'text-slate-400 hover:text-slate-600'}`}>سجل الزيارات</button>
              <button onClick={() => setActiveProfileTab('file')} className={`px-8 py-2.5 rounded-lg text-sm font-black transition-all ${activeProfileTab === 'file' ? 'bg-[#119484]/10 text-[#119484]' : 'text-slate-400 hover:text-slate-600'}`}>الملف الطبي</button>
           </div>
           <div className="flex items-center gap-4">
              <button onClick={() => initiateDelete(selectedPatient)} className="text-red-400 hover:text-red-600 flex items-center gap-1.5 text-xs font-black transition-all py-1 px-3 bg-red-500/10 rounded-full"><Trash2 className="w-3.5 h-3.5" /><span>حذف ملف المراجع</span></button>
              <button onClick={() => setSelectedPatient(null)} className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-xs font-bold transition-all">إغلاق الملف والعودة للسجل<X className="w-4 h-4" /></button>
           </div>
        </div>

        <div className={`bg-white dark:bg-slate-900 rounded-[2.5rem] border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'} shadow-sm p-6 lg:p-10 space-y-10`}>
           {activeProfileTab === 'visits' ? (
             <>
               <section className="space-y-6">
                  <div className="text-center"><h2 className="text-2xl font-black text-slate-800 dark:text-slate-50">خريطة الأسنان</h2></div>
                  {renderToothChart()}
               </section>
               <section className="space-y-6">
                  <div className="flex items-center justify-end gap-2 border-r-4 border-indigo-500 pr-4"><h2 className="text-xl font-black text-slate-800 dark:text-slate-100">ملخص المدفوعات والديون</h2><CreditCard className="w-5 h-5 text-indigo-500" /></div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className={`p-8 ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-white border-slate-200'} border rounded-3xl text-center shadow-sm`}><p className="text-xs font-black text-slate-400 mb-2">المبلغ الكلي</p><p className={`text-2xl font-black ${isDarkMode ? 'text-slate-50' : 'text-slate-800'}`}>IQD {financialSummary.total.toLocaleString()}</p></div>
                     <div className={`p-8 ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-white border-slate-200'} border rounded-3xl text-center shadow-sm`}><p className="text-xs font-black text-slate-400 mb-2">المبلغ المدفوع</p><p className="text-2xl font-black text-[#119484]">IQD {financialSummary.paid.toLocaleString()}</p></div>
                     <div className={`p-8 ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-white border-slate-200'} border rounded-3xl text-center shadow-sm`}><p className="text-xs font-black text-slate-400 mb-2">المبلغ المتبقي</p><p className="text-2xl font-black text-red-500">IQD {financialSummary.remaining.toLocaleString()}</p></div>
                  </div>
               </section>
               <section className="space-y-6">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-r-4 border-slate-400 pr-4"><div className="text-right"><h2 className="text-xl font-black text-slate-800 dark:text-slate-100">سجل الزيارات والعلاجات</h2><p className="text-[10px] text-slate-400 font-bold">جميع العلاجات المسجلة للمريض</p></div><FileText className="w-6 h-6 text-slate-400 hidden md:block" /></div>
                  <div className={`overflow-x-auto no-scrollbar rounded-3xl border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'} shadow-sm`}>
                     <table className="w-full text-right border-collapse">
                        <thead>
                           <tr className={`${isDarkMode ? 'bg-slate-950' : 'bg-slate-50'} border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} text-slate-400 text-[10px] font-black uppercase tracking-wider`}>
                              <th className="px-6 py-4">التاريخ</th><th className="px-6 py-4">نوع العلاج</th><th className="px-6 py-4 text-center">المبلغ الكلي</th><th className="px-6 py-4 text-center">المبلغ المدفوع</th><th className="px-6 py-4 text-center">المبلغ المتبقي</th><th className="px-6 py-4">تفاصيل الجلسة</th><th className="px-6 py-4">ملاحظات</th><th className="px-6 py-4 text-left">الإجراءات</th>
                           </tr>
                        </thead>
                        <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
                           {selectedPatient.pastTreatments.map(t => (
                              <tr key={t.id} className={`${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'} transition-colors`}>
                                 <td className={`px-6 py-5 text-xs font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} whitespace-nowrap`}>{t.date}</td>
                                 <td className="px-6 py-5"><span className={`px-3 py-1 rounded-lg text-[10px] font-black text-white ${TREATMENT_CATEGORIES.find(c => t.procedure.includes(c.name))?.color || 'bg-slate-500'} shadow-sm`}>{t.procedure}</span></td>
                                 <td className={`px-6 py-5 text-center text-xs font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{t.totalAmount?.toLocaleString()}</td>
                                 <td className="px-6 py-5 text-center text-xs font-black text-[#119484]">{t.paidAmount?.toLocaleString()}</td>
                                 <td className="px-6 py-5 text-center text-xs font-black text-red-500">{t.remainingAmount?.toLocaleString()}</td>
                                 <td className="px-6 py-5 text-[10px] font-bold text-slate-400">{t.teethNumbers ? `سن رقم ${t.teethNumbers.join(', ')}` : '-'}</td>
                                 <td className="px-6 py-5 text-[10px] font-bold text-slate-400 max-w-[150px] truncate">{t.notes || '-'}</td>
                                 <td className="px-6 py-5 text-left">
                                    <div className="flex items-center gap-2">
                                       <button className={`p-2 ${isDarkMode ? 'text-slate-500 hover:text-[#119484] border-slate-800' : 'text-slate-400 hover:text-[#119484] border-slate-100'} border rounded-lg`}><Printer className="w-4 h-4" /></button>
                                       <button className={`p-2 ${isDarkMode ? 'text-slate-500 hover:text-red-500 border-slate-800' : 'text-slate-400 hover:text-red-500 border-slate-100'} border rounded-lg`}><Trash2 className="w-4 h-4" /></button>
                                       <button className={`p-2 ${isDarkMode ? 'text-slate-500 hover:text-blue-500 border-slate-800' : 'text-slate-400 hover:text-blue-500 border-slate-100'} border rounded-lg`}><Edit3 className="w-4 h-4" /></button>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </section>
             </>
           ) : (
             <div className="space-y-12 animate-in fade-in slide-in-from-top-4 duration-500">
                <header className="flex flex-col md:flex-row items-center justify-between gap-4">
                   <div className="text-right"><h2 className="text-2xl font-black text-slate-800 dark:text-slate-50">التاريخ الطبي للمراجع</h2><p className="text-sm text-slate-400 font-bold">إدارة الأمراض المزمنة والسوابق المرضية</p></div>
                   <button onClick={handleSaveMedicalFile} disabled={isSavingMedical} className="flex items-center gap-2 bg-[#119484] text-white px-8 py-3 rounded-2xl font-black shadow-lg hover:brightness-110 active:scale-95 transition-all disabled:opacity-50">{isSavingMedical ? <Activity className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}<span>حفظ التعديلات</span></button>
                </header>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                   <section className={`p-8 rounded-[2rem] border ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50/50 border-slate-200'} space-y-6`}>
                      <div className="flex items-center justify-end gap-3 text-[#119484]"><h3 className="text-lg font-black">الأمراض المزمنة</h3><Stethoscope className="w-6 h-6" /></div>
                      <div className="flex flex-wrap gap-2 justify-end">{CHRONIC_DISEASES_LIST.map(disease => { const isSelected = editedChronicConditions.includes(disease); return (<button key={disease} onClick={() => toggleItemInList(disease, editedChronicConditions, setEditedChronicConditions)} className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${isSelected ? 'bg-[#119484] text-white border-[#119484] shadow-md' : `${isDarkMode ? 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600' : 'bg-white text-slate-500 border-slate-200 hover:border-teal-300'}`}`}>{disease}</button>);})}</div>
                   </section>
                   <section className={`p-8 rounded-[2rem] border ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50/50 border-slate-200'} space-y-6`}>
                      <div className="flex items-center justify-end gap-3 text-indigo-500"><h3 className="text-lg font-black">سجل الأسنان السابق</h3><History className="w-6 h-6" /></div>
                      <div className="flex flex-wrap gap-2 justify-end">{DENTAL_HISTORY_LIST.map(item => { const isSelected = editedPastDentalHistory.includes(item); return (<button key={item} onClick={() => toggleItemInList(item, editedPastDentalHistory, setEditedPastDentalHistory)} className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${isSelected ? 'bg-indigo-500 text-white border-indigo-500 shadow-md' : `${isDarkMode ? 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'}`}`}>{item}</button>);})}</div>
                   </section>
                   <section className={`p-8 rounded-[2rem] border ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50/50 border-slate-200'} space-y-4 lg:col-span-2`}>
                      <div className="flex items-center justify-end gap-3 text-amber-500"><h3 className="text-lg font-black">ملاحظات طبية إضافية وتاريخ دوائي</h3><Pill className="w-6 h-6" /></div>
                      <textarea className={`w-full p-6 rounded-2xl border-none outline-none text-right text-sm font-bold h-32 no-scrollbar ${isDarkMode ? 'bg-slate-900 text-slate-200' : 'bg-white text-slate-800'}`} placeholder="اكتب أي ملاحظات طبية مهمة أو أدوية يتناولها المريض حالياً..." value={editedMedicalHistory.join('\n')} onChange={(e) => setEditedMedicalHistory(e.target.value.split('\n'))} />
                   </section>
                </div>
             </div>
           )}
        </div>

        {isTreatmentModalOpen && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
            <div className={`bg-white dark:bg-slate-900 w-[95%] max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 border ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
               <header className="bg-[#119484] p-8 text-white flex items-center justify-between"><h3 className="text-xl font-black">تسجيل علاج جديد</h3><button onClick={() => setIsTreatmentModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl"><X className="w-6 h-6" /></button></header>
               <form onSubmit={handleSaveVisit} className="p-8 space-y-5 text-right">
                  <div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">نوع العلاج</label><select required className={`w-full ${isDarkMode ? 'bg-slate-950 text-slate-200 border-slate-800' : 'bg-slate-50 text-slate-800 border-slate-200'} border-none rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newVisitData.treatment} onChange={e => setNewVisitData({...newVisitData, treatment: e.target.value})}>{TREATMENT_CATEGORIES.map(opt => <option key={opt.name} value={opt.name}>{opt.name}</option>)}</select></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">المبلغ الكلي</label><input type="number" required className={`w-full ${isDarkMode ? 'bg-slate-950 text-slate-200' : 'bg-slate-50'} border-none rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newVisitData.cost} onChange={e => setNewVisitData({...newVisitData, cost: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">المدفوع</label><input type="number" required className={`w-full ${isDarkMode ? 'bg-slate-950 text-slate-200' : 'bg-slate-50'} border-none rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newVisitData.paid} onChange={e => setNewVisitData({...newVisitData, paid: e.target.value})} /></div>
                  </div>
                  <div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">ملاحظات</label><textarea className={`w-full ${isDarkMode ? 'bg-slate-950 text-slate-200' : 'bg-slate-50'} border-none rounded-2xl py-4 px-6 text-sm h-24 outline-none`} value={newVisitData.notes} onChange={e => setNewVisitData({...newVisitData, notes: e.target.value})} /></div>
                  <button type="submit" className="w-full bg-[#119484] text-white py-4 rounded-3xl font-black shadow-lg hover:brightness-110 transition-all">حفظ الإجراء في السجل الطبي والمالي</button>
               </form>
            </div>
          </div>
        )}

        {isDeleteConfirmOpen && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in">
            <div className={`bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden p-8 text-center space-y-6 border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}><div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto text-red-500"><UserX className="w-10 h-10" /></div><div className="space-y-2"><h3 className={`text-xl font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>حذف ملف المراجع؟</h3><p className="text-sm text-slate-500 font-bold leading-relaxed">هل أنت متأكد من رغبتك في حذف ملف المراجع <span className="text-red-500">"{patientToDelete?.name}"</span>؟ لا يمكن التراجع عن هذا الإجراء وسيتم مسح كافة السجلات الطبية والمالية المرتبطة به.</p></div><div className="grid grid-cols-2 gap-3"><button onClick={() => setIsDeleteConfirmOpen(false)} className={`py-4 rounded-2xl font-black ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'} hover:brightness-110 transition-all`}>إلغاء</button><button onClick={handleConfirmDelete} className="py-4 rounded-2xl font-black bg-red-500 text-white shadow-lg shadow-red-500/20 hover:brightness-110 transition-all">نعم، احذف</button></div></div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-6 animate-in fade-in duration-500 font-['Tajawal'] ${isDarkMode ? 'dark' : ''}`} dir="rtl">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4"><h1 className={`text-xl lg:text-3xl font-black text-right w-full sm:w-auto ${isDarkMode ? 'text-slate-50' : 'text-slate-800'}`}>سجل المرضى</h1><button onClick={() => setIsAddPatientModalOpen(true)} className="flex items-center gap-2 bg-[#119484] text-white px-6 py-3 rounded-2xl hover:brightness-110 transition-all shadow-md active:scale-95 font-bold text-sm w-full sm:w-auto justify-center"><UserPlus className="w-5 h-5" /><span>إضافة مريض جديد</span></button></div>
      <div className={`${isDarkMode ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-100 shadow-sm'} rounded-[2.5rem] border overflow-hidden transition-colors`}><div className={`p-6 lg:p-8 pb-4 flex flex-col lg:flex-row items-center justify-between gap-4 border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-50'}`}><div className="relative w-full lg:w-96"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" /><input type="text" placeholder="ابحث بالاسم أو رقم الهاتف..." className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-none text-slate-800'} rounded-2xl py-3.5 pl-10 pr-4 outline-none text-right text-sm font-bold focus:ring-2 focus:ring-[#119484]/20 transition-all`} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div><h2 className={`text-sm lg:text-lg font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>المراجعون المسجلون ({filteredPatients.length})</h2></div>
      <div className="overflow-x-auto no-scrollbar"><table className="w-full text-right border-collapse min-w-[800px]"><thead><tr className={`border-b ${isDarkMode ? 'border-slate-800 bg-slate-950/30' : 'border-slate-50 bg-slate-50/30'} text-slate-400 text-[10px] font-black uppercase tracking-widest`}><th className="px-8 py-5 text-right">المراجع</th><th className="px-8 py-5 text-center">الهاتف</th><th className="px-8 py-5 text-center">الحالة</th><th className="px-8 py-5 text-left">التفاصيل</th></tr></thead><tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-50'}`}>{filteredPatients.map(p => { const pendingAppts = appointments.filter(a => a.patientId === p.id && a.status === 'مؤكد').length; return (<tr key={p.id} className={`${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/50'} transition-all group cursor-pointer`} onClick={() => setPatientWithOptions(p)}><td className="px-8 py-5"><div className="flex items-center gap-4"><div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${p.gender === 'ذكر' ? (isDarkMode ? 'bg-emerald-900/30 text-emerald-400' : 'bg-emerald-100 text-emerald-700') : (isDarkMode ? 'bg-pink-900/30 text-pink-400' : 'bg-pink-50 text-pink-600')}`}><UserRound className="w-6 h-6" /></div><div className="text-right"><span className={`font-black text-base block ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>{p.name}</span><span className="text-[10px] font-bold text-slate-500">زيارة: {p.pastTreatments.length > 0 ? p.pastTreatments[p.pastTreatments.length-1].date : "لا توجد"}</span></div></div></td><td className={`px-8 py-5 text-center font-mono text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{p.phone || '-'}</td><td className="px-8 py-5 text-center"><span className={`px-4 py-1.5 rounded-full text-[10px] font-black whitespace-nowrap ${pendingAppts === 0 ? (isDarkMode ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'bg-emerald-100 text-emerald-700') : (isDarkMode ? 'bg-blue-950 text-blue-400 border border-blue-900/50' : 'bg-blue-100 text-blue-700')}`}>{pendingAppts === 0 ? "منتهية" : `قادم (${pendingAppts})`}</span></td><td className="px-8 py-5 text-left"><div className={`inline-flex p-2 ${isDarkMode ? 'bg-slate-950 text-slate-700' : 'bg-slate-50 text-slate-300'} rounded-xl group-hover:text-[#119484] group-hover:bg-[#119484]/10 transition-all`}><ChevronLeft className="w-5 h-5" /></div></td></tr>); })}</tbody></table></div></div>
      {patientWithOptions && (<div className="fixed inset-0 z-[350] flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-md animate-in fade-in" onClick={() => setPatientWithOptions(null)}><div className={`bg-white dark:bg-slate-900 w-full sm:w-[95%] sm:max-w-md rounded-t-[3rem] sm:rounded-[3rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 p-10 text-right space-y-6 border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`} onClick={e => e.stopPropagation()}><div className="flex items-center justify-between mb-4"><button onClick={() => setPatientWithOptions(null)} className={`p-2 ${isDarkMode ? 'bg-slate-950 text-slate-400' : 'bg-slate-50 text-slate-400'} rounded-xl`}><X className="w-6 h-6" /></button><div className="text-right"><h3 className={`text-2xl font-black ${isDarkMode ? 'text-slate-50' : 'text-slate-800'}`}>{patientWithOptions.name}</h3><p className="text-xs text-slate-500 font-bold">يرجى اختيار الإجراء المطلوب للمراجع</p></div></div><div className="grid grid-cols-1 gap-4"><button onClick={() => { setSelectedPatient(patientWithOptions); setPatientWithOptions(null); }} className="flex items-center justify-between bg-[#119484] text-white p-6 rounded-[2rem] font-black shadow-lg hover:brightness-110 active:scale-95 transition-all w-full"><FolderOpen className="w-6 h-6" /><span className="text-lg">فتح ملف المراجع</span></button><button onClick={() => { onScheduleAppointment?.(patientWithOptions); setPatientWithOptions(null); }} className={`flex items-center justify-between ${isDarkMode ? 'bg-slate-800' : 'bg-slate-800'} text-white p-6 rounded-[2rem] font-black shadow-lg hover:brightness-110 active:scale-95 transition-all w-full`}><CalendarPlus className="w-6 h-6" /><span className="text-lg">إضافة موعد مسبق</span></button><button onClick={() => initiateDelete(patientWithOptions)} className="flex items-center justify-between bg-red-500/10 text-red-500 p-4 rounded-2xl font-black hover:bg-red-500 hover:text-white active:scale-95 transition-all w-full border border-red-500/20"><Trash2 className="w-5 h-5" /><span className="text-base">حذف ملف المراجع</span></button></div></div></div>)}
      {isAddPatientModalOpen && (<div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in"><div className={`bg-white dark:bg-slate-900 w-[95%] max-w-md rounded-[3rem] shadow-2xl overflow-hidden p-10 text-right space-y-6 border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}><h3 className={`text-xl font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>إضافة مريض جديد</h3><form onSubmit={handleAddPatientSubmit} className="space-y-4"><div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">الاسم الكامل</label><input type="text" required className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newPatientData.name} onChange={e => setNewPatientData({...newPatientData, name: e.target.value})} /></div><div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">الهاتف</label><input type="text" className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newPatientData.phone} onChange={e => setNewPatientData({...newPatientData, phone: e.target.value})} /></div><div className="grid grid-cols-2 gap-4"><div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">العمر</label><input type="number" className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newPatientData.age} onChange={e => setNewPatientData({...newPatientData, age: e.target.value})} /></div><div className="space-y-1"><label className="text-xs font-black text-slate-400 mr-2">الجنس</label><select className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newPatientData.gender} onChange={e => setNewPatientData({...newPatientData, gender: e.target.value as any})}><option value="ذكر">ذكر</option><option value="أنثى">أنثى</option></select></div></div><button type="submit" className="w-full bg-[#119484] text-white py-4 rounded-3xl font-black shadow-lg mt-4 hover:brightness-110 active:scale-95 transition-all">حفظ البيانات</button><button type="button" onClick={() => setIsAddPatientModalOpen(false)} className="w-full text-slate-500 text-sm font-bold pt-2 hover:text-slate-400">إلغاء</button></form></div></div>)}
    </div>
  );
};

export default PatientList;
