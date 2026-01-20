
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  UserPlus, 
  Trash2,
  ArrowRight,
  ShieldAlert,
  History,
  X,
  UserX,
  FolderHeart,
  Phone,
  UserRound,
  IdCard,
  Activity,
  AlertTriangle,
  Plus,
  UserCog,
  Save,
  Edit3,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { Patient, Appointment, PastTreatment } from '../types';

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
  doctorName: string;
}

// تعريف فئات العلاج مع ألوانها المحددة
const TREATMENT_CATEGORIES = [
  { name: "حشو تجميلي", color: "bg-blue-500", border: "border-blue-400" },
  { name: "حشو جذور", color: "bg-orange-500", border: "border-orange-400" },
  { name: "قلع بسيط", color: "bg-red-500", border: "border-red-400" },
  { name: "قلع جراحي", color: "bg-red-700", border: "border-red-600" },
  { name: "جسر / تركيبات", color: "bg-purple-600", border: "border-purple-500" },
  { name: "تنظيف وتلميع", color: "bg-teal-400", border: "border-teal-300" },
  { name: "زراعة أسنان", color: "bg-indigo-600", border: "border-indigo-500" },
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
  onModalOpened,
  doctorName
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'file' | 'visits'>('file');
  const [isPermanent, setIsPermanent] = useState(true);
  
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState(false);
  const [isEditPatientModalOpen, setIsEditPatientModalOpen] = useState(false);
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [isAddConditionModalOpen, setIsAddConditionModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [patientIdToDelete, setPatientIdToDelete] = useState<string | null>(null);
  
  // اختيار الأسنان المتعدد
  const [selectedTeeth, setSelectedTeeth] = useState<number[]>([]);

  const [newCondition, setNewCondition] = useState({ type: 'حالة مزمنة', name: '' });
  const [newPatientData, setNewPatientData] = useState({
    name: '', phone: '', age: '', gender: 'ذكر' as 'ذكر' | 'أنثى'
  });

  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  const [newVisitData, setNewVisitData] = useState({
    treatment: TREATMENT_CATEGORIES[0].name, 
    cost: '', 
    paid: '', 
    notes: '',
    remaining: 0
  });

  // حساب المتبقي تلقائياً
  useEffect(() => {
    const cost = parseFloat(newVisitData.cost) || 0;
    const paid = parseFloat(newVisitData.paid) || 0;
    setNewVisitData(prev => ({ ...prev, remaining: cost - paid }));
  }, [newVisitData.cost, newVisitData.paid]);

  // تحديث المريض المختار عند تحديث القائمة العامة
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

  // منطق تلوين الأسنان بناءً على آخر إجراء
  const toothStyleMap = useMemo(() => {
    const map = new Map<number, { color: string, border: string }>();
    if (!selectedPatient) return map;

    // نقوم بالمرور على العلاجات القديمة ونحدث الخريطة
    selectedPatient.pastTreatments.forEach(t => {
      const teeth = t.teethNumbers || (t.toothNumber ? [t.toothNumber] : []);
      const category = TREATMENT_CATEGORIES.find(c => t.procedure.includes(c.name.split(' ')[0]));
      
      if (category) {
        teeth.forEach(num => map.set(num, { color: category.color, border: category.border }));
      }
    });

    return map;
  }, [selectedPatient]);

  const handleToothClick = (num: number) => {
    setSelectedTeeth(prev => 
      prev.includes(num) ? prev.filter(t => t !== num) : [...prev, num]
    );
  };

  const handleAddPatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPatient) return;
    const patient: Patient = {
      id: Math.random().toString(36).substr(2, 9),
      name: newPatientData.name,
      phone: newPatientData.phone,
      age: parseInt(newPatientData.age) || 0,
      gender: newPatientData.gender,
      medicalHistory: [],
      chronicConditions: [],
      allergies: [],
      pastTreatments: [],
      lastVisitStatus: 'انتظار'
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

  const handleSaveVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !onAddAppointment || !onUpdatePatient || selectedTeeth.length === 0) return;
    
    const visitDate = new Date().toISOString().split('T')[0];
    const costVal = parseFloat(newVisitData.cost) || 0;
    const paidVal = parseFloat(newVisitData.paid) || 0;

    const newApp: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      date: visitDate,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      treatment: newVisitData.treatment,
      doctorName: doctorName,
      status: 'تم',
      cost: costVal,
      paidAmount: paidVal,
      remainingAmount: costVal - paidVal,
      teethNumbers: [...selectedTeeth]
    };
    
    onAddAppointment(newApp);

    const updatedPatient: Patient = {
      ...selectedPatient,
      pastTreatments: [
        ...selectedPatient.pastTreatments,
        {
          id: `pt-${Date.now()}`,
          date: visitDate,
          procedure: newVisitData.treatment,
          notes: newVisitData.notes,
          doctor: doctorName,
          teethNumbers: [...selectedTeeth],
          totalAmount: costVal,
          paidAmount: paidVal,
          remainingAmount: costVal - paidVal
        }
      ]
    };
    onUpdatePatient(updatedPatient);

    setIsTreatmentModalOpen(false);
    setSelectedTeeth([]);
    setNewVisitData({ treatment: TREATMENT_CATEGORIES[0].name, cost: '', paid: '', notes: '', remaining: 0 });
  };

  const handleDeleteTreatment = (treatmentId: string) => {
    if (!selectedPatient || !onUpdatePatient) return;
    if (confirm('هل أنت متأكد من حذف هذا السجل؟')) {
      const updated = {
        ...selectedPatient,
        pastTreatments: selectedPatient.pastTreatments.filter(t => t.id !== treatmentId)
      };
      onUpdatePatient(updated);
    }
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
            {currentUpper.map((side, sIdx) => ( side.map(t => {
                const isSelected = selectedTeeth.includes(t);
                const status = toothStyleMap.get(t);
                return (
                  <button key={t} type="button" onClick={() => handleToothClick(t)} 
                    className={`w-9 h-11 lg:w-10 lg:h-12 flex flex-col items-center justify-center border-2 rounded-t-xl transition-all shadow-sm ${
                      isSelected 
                      ? 'bg-yellow-400 border-yellow-500 text-yellow-900 animate-pulse scale-110 z-10' 
                      : status 
                        ? `${status.color} ${status.border} text-white`
                        : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-400 hover:border-teal-300'
                    }`}
                  >
                    <span className="text-[9px] lg:text-[10px] font-black">{t}</span>
                    <div className={`w-3 h-3 lg:w-4 lg:h-4 rounded-full border border-current mt-1 ${status || isSelected ? 'bg-white/30' : ''}`}></div>
                  </button>
                );
              })
            ))}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">الفك العلوي</p>
        </div>
        
        <div className="flex justify-center -my-6">
           {selectedTeeth.length > 0 && (
             <button 
               onClick={() => setIsTreatmentModalOpen(true)}
               className="bg-teal-600 text-white px-6 py-2.5 rounded-full font-black shadow-xl animate-in zoom-in duration-300 flex items-center gap-2 border-2 border-white z-20 hover:bg-teal-700 active:scale-95"
             >
               <CheckCircle2 className="w-5 h-5" />
               <span>تسجيل إجراء لـ ({selectedTeeth.length}) سن</span>
             </button>
           )}
        </div>

        <div className="h-px bg-slate-100 dark:bg-slate-700 w-full relative min-w-[600px]">
           <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-800 px-4 text-[8px] font-bold text-slate-300">خط الإطباق</div>
        </div>
        <div className="flex flex-col items-center gap-4 min-w-[600px]">
          <div className="flex justify-center gap-4 w-full">
            {currentLower.map((side, sIdx) => ( side.map(t => {
                const isSelected = selectedTeeth.includes(t);
                const status = toothStyleMap.get(t);
                return (
                  <button key={t} type="button" onClick={() => handleToothClick(t)} 
                    className={`w-9 h-11 lg:w-10 lg:h-12 flex flex-col items-center justify-center border-2 rounded-b-xl transition-all shadow-sm ${
                      isSelected 
                      ? 'bg-yellow-400 border-yellow-500 text-yellow-900 animate-pulse scale-110 z-10' 
                      : status 
                        ? `${status.color} ${status.border} text-white`
                        : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-400 hover:border-teal-300'
                    }`}
                  >
                    <div className={`w-3 h-3 lg:w-4 lg:h-4 rounded-full border border-current mb-1 ${status || isSelected ? 'bg-white/30' : ''}`}></div>
                    <span className="text-[9px] lg:text-[10px] font-black">{t}</span>
                  </button>
                );
              })
            ))}
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">الفك السفلي</p>
        </div>
      </div>
    );
  };

  const getStatusColorClass = (proc: string) => {
    const category = TREATMENT_CATEGORIES.find(c => proc.includes(c.name.split(' ')[0]));
    return category ? category.color : 'bg-slate-500';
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

            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-full md:w-auto overflow-x-auto no-scrollbar">
              <button onClick={() => setActiveProfileTab('file')} className={`flex-1 md:flex-none px-4 lg:px-6 py-2 rounded-xl text-xs lg:text-sm font-bold whitespace-nowrap ${activeProfileTab === 'file' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400'}`}>الملف الطبي</button>
              <button onClick={() => setActiveProfileTab('visits')} className={`flex-1 md:flex-none px-4 lg:px-6 py-2 rounded-xl text-xs lg:text-sm font-bold whitespace-nowrap ${activeProfileTab === 'visits' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400'}`}>الزيارات</button>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
             <button onClick={() => { setEditingPatient(selectedPatient); setIsEditPatientModalOpen(true); }} className="flex items-center gap-2 px-3 py-2 text-teal-600 hover:bg-teal-50 rounded-xl transition-all border border-teal-100 font-bold text-xs lg:text-sm">
                <UserCog className="w-4 h-4" />
                <span>تعديل البيانات</span>
             </button>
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
                    <button onClick={() => setIsAddConditionModalOpen(true)} className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors">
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
               <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm text-right">
                  <h3 className="text-lg font-bold mb-4 flex items-center justify-end gap-2">التواصل <Phone className="text-blue-500 w-5 h-5" /></h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between"><span className="text-sm font-bold font-mono">{selectedPatient.phone || '-'}</span><span className="text-[10px] text-slate-400 font-bold uppercase">الهاتف</span></div>
                    <div className="flex items-center justify-between"><span className="text-sm font-bold">{selectedPatient.age} سنة</span><span className="text-[10px] text-slate-400 font-bold uppercase">العمر</span></div>
                  </div>
               </div>
            </div>

            <div className="lg:col-span-8 p-6 lg:p-8 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm order-1 lg:order-2">
               <h3 className="text-xl font-bold mb-6 flex items-center justify-end gap-2">سجل العلاجات <History className="text-indigo-500" /></h3>
               <div className="space-y-4 max-h-[600px] overflow-y-auto no-scrollbar">
                  {selectedPatient.pastTreatments.map(t => (
                    <div key={t.id} className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700 text-right relative group hover:border-teal-300 transition-all">
                       <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                             <button onClick={() => handleDeleteTreatment(t.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                             <button className="p-2 text-slate-300 hover:text-teal-500 transition-colors"><Edit3 className="w-4 h-4" /></button>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-slate-400 font-mono">{t.date}</span>
                            <div className="flex flex-wrap gap-1">
                              {(t.teethNumbers || (t.toothNumber ? [t.toothNumber] : [])).map(num => (
                                <span key={num} className="px-2 py-0.5 bg-teal-600 text-white rounded-md text-[10px] font-black">#{num}</span>
                              ))}
                            </div>
                            <p className="font-black text-sm lg:text-base">{t.procedure}</p>
                            <div className={`w-3 h-3 rounded-full ${getStatusColorClass(t.procedure)}`} />
                          </div>
                       </div>
                       <p className="text-xs text-slate-500 mb-3">{t.notes || 'لا توجد ملاحظات'}</p>
                       <div className="flex items-center justify-end gap-6 text-[10px] font-black">
                          <span className="text-red-500">المتبقي: {formatCurrency(t.remainingAmount || 0)}</span>
                          <span className="text-emerald-600">المدفوع: {formatCurrency(t.paidAmount || 0)}</span>
                          <span className="text-slate-400">الإجمالي: {formatCurrency(t.totalAmount || 0)}</span>
                       </div>
                    </div>
                  ))}
                  {selectedPatient.pastTreatments.length === 0 && <div className="text-center py-20 text-slate-300 font-bold">لا يوجد سجل علاجات</div>}
               </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border text-center border-slate-100 shadow-sm"><p className="text-[10px] text-slate-400 font-bold mb-1">المبلغ الكلي</p><p className="text-xl font-black">{formatCurrency(financialSummary.total)}</p></div>
              <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border text-center border-slate-100 shadow-sm"><p className="text-[10px] text-slate-400 font-bold mb-1">المدفوع</p><p className="text-xl font-black text-emerald-500">{formatCurrency(financialSummary.paid)}</p></div>
              <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border text-center border-slate-100 shadow-sm"><p className="text-[10px] text-slate-400 font-bold mb-1">المتبقي</p><p className="text-xl font-black text-red-500">{formatCurrency(financialSummary.remaining)}</p></div>
            </div>
            
            <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
               <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                  <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-xl w-full sm:w-auto">
                    <button onClick={() => setIsPermanent(false)} className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${!isPermanent ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400'}`}>لبنية</button>
                    <button onClick={() => setIsPermanent(true)} className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${isPermanent ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400'}`}>دائمة</button>
                  </div>
                  <div className="text-right">
                    <h3 className="text-lg lg:text-xl font-bold flex items-center justify-end gap-2">خريطة الأسنان <Activity className="text-teal-500 w-5 h-5" /></h3>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">اضغط على سن واحد أو أكثر لتسجيل إجراء جديد</p>
                  </div>
               </div>
               {renderToothChart()}
               <div className="mt-8 border-t pt-8">
                  <h4 className="text-lg font-bold mb-4 text-right">سجل الزيارات والحسابات</h4>
                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-right border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b text-slate-400 text-[10px] uppercase font-bold"><th className="pb-4 text-right">التاريخ</th><th className="pb-4 text-right">الأسنان</th><th className="pb-4 text-right">الإجراء</th><th className="pb-4 text-right">المدفوع</th><th className="pb-4 text-right">المتبقي</th><th className="pb-4 text-left">الحالة</th></tr>
                      </thead>
                      <tbody className="divide-y text-sm">
                        {patientVisits.map(v => (
                          <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                            <td className="py-4 font-mono text-xs">{v.date}</td>
                            <td className="py-4 font-bold text-slate-400 text-xs">{(v.teethNumbers || []).join(', ') || '#'+v.toothNumber}</td>
                            <td className="py-4"><div className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${getStatusColorClass(v.treatment)}`} /><span className="font-bold text-teal-600 text-xs">{v.treatment}</span></div></td>
                            <td className="py-4 text-emerald-500 font-bold text-xs">{formatCurrency(v.paidAmount || 0)}</td>
                            <td className="py-4 text-red-500 font-bold text-xs">{formatCurrency(v.remainingAmount || 0)}</td>
                            <td className="py-4 text-left"><span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black">تم</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
               </div>
            </div>
          </div>
        )}

        {isEditPatientModalOpen && editingPatient && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-[95%] max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 p-8 text-right space-y-4">
              <h3 className="text-xl font-bold">تعديل بيانات المريض</h3>
              <div className="space-y-1"><label className="text-xs font-bold">الاسم</label><input type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl" value={editingPatient.name} onChange={e => setEditingPatient({...editingPatient, name: e.target.value})} /></div>
              <div className="space-y-1"><label className="text-xs font-bold">الهاتف</label><input type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl" value={editingPatient.phone} onChange={e => setEditingPatient({...editingPatient, phone: e.target.value})} /></div>
              <button onClick={() => { if(onUpdatePatient) onUpdatePatient(editingPatient); setIsEditPatientModalOpen(false); }} className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold">حفظ</button>
              <button onClick={() => setIsEditPatientModalOpen(false)} className="w-full text-slate-400 text-sm">إلغاء</button>
            </div>
          </div>
        )}

        {isTreatmentModalOpen && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-[95%] max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 max-h-[90vh] overflow-y-auto no-scrollbar">
               <header className="bg-teal-600 p-6 text-white flex items-center justify-between sticky top-0 z-10">
                  <div className="flex items-center gap-3"><div className="px-3 py-1 bg-white/20 rounded-xl font-black text-xs">{selectedTeeth.join(', ')}</div><h3 className="text-lg font-bold">تسجيل إجراء علاجي</h3></div>
                  <button onClick={() => setIsTreatmentModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl"><X className="w-5 h-5" /></button>
               </header>
               <form onSubmit={handleSaveVisit} className="p-8 space-y-5 text-right">
                  <div className="space-y-1"><label className="text-xs font-bold">نوع العلاج</label>
                    <select required className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm font-bold" value={newVisitData.treatment} onChange={e => setNewVisitData({...newVisitData, treatment: e.target.value})}>
                      {TREATMENT_CATEGORIES.map(opt => <option key={opt.name} value={opt.name}>{opt.name}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><label className="text-xs font-bold">المبلغ الكلي</label><input type="number" required className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm font-black" value={newVisitData.cost} onChange={e => setNewVisitData({...newVisitData, cost: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-xs font-bold">المدفوع</label><input type="number" required className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm font-black" value={newVisitData.paid} onChange={e => setNewVisitData({...newVisitData, paid: e.target.value})} /></div>
                  </div>
                  <div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-xl flex justify-between items-center border border-red-100">
                     <span className="text-sm font-black text-red-600">{formatCurrency(newVisitData.remaining)}</span><span className="text-xs font-bold text-red-500">المبلغ المتبقي:</span>
                  </div>
                  <div className="space-y-1"><label className="text-xs font-bold">ملاحظات</label><textarea className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm h-24" value={newVisitData.notes} onChange={e => setNewVisitData({...newVisitData, notes: e.target.value})} /></div>
                  <button type="submit" className="w-full bg-teal-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-teal-700 transition-all flex items-center justify-center gap-2"><Save className="w-5 h-5" /><span>حفظ الإجراء</span></button>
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
          <span>إضافة مريض</span><UserPlus className="w-5 h-5" />
        </button>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="p-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" /><input type="text" placeholder="بحث باسم المريض..." className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-2.5 pl-10 pr-4 outline-none text-right text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <h2 className="text-lg font-bold">المرضى المسجلون ({filteredPatients.length})</h2>
        </div>
        <div className="p-8 pt-0 overflow-x-auto no-scrollbar">
          <table className="w-full text-right border-collapse min-w-[600px]">
            <thead><tr className="border-b text-slate-400 text-xs font-bold uppercase tracking-wider"><th className="px-4 py-4 text-right">المريض</th><th className="px-4 py-4 text-left">الهاتف</th><th className="px-4 py-4 text-left">الملف</th><th className="px-4 py-4 text-left">الإجراءات</th></tr></thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {filteredPatients.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-all group">
                  <td className="px-4 py-6"><div className="flex items-center justify-start gap-3"><div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${p.gender === 'ذكر' ? 'bg-blue-50 text-blue-500' : 'bg-pink-50 text-pink-500'}`}><UserRound className="w-6 h-6" /></div><div className="text-right min-w-0"><span className="font-black text-base block truncate max-w-[120px]">{p.name}</span><span className="text-[9px] font-bold text-teal-600">#{10000 + parseInt(p.id)}</span></div></div></td>
                  <td className="px-4 py-6 text-left font-mono tracking-tighter text-sm">{p.phone || '-'}</td>
                  <td className="px-4 py-6 text-left"><button onClick={() => setSelectedPatient(p)} className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:shadow-lg active:scale-95 transition-all"><span>عرض الملف</span><FolderHeart className="w-4 h-4" /></button></td>
                  <td className="px-4 py-6 text-left"><div className="flex items-center justify-end gap-1"><button onClick={() => { setEditingPatient(p); setIsEditPatientModalOpen(true); }} className="p-2 text-teal-500 hover:bg-teal-50 rounded-xl transition-all"><UserCog className="w-4 h-4" /></button><button onClick={() => confirmDelete(p.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isAddPatientModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-[95%] max-w-md rounded-3xl shadow-2xl overflow-hidden p-8 text-right space-y-4">
             <h3 className="text-lg font-bold">إضافة مريض جديد</h3>
             <form onSubmit={handleAddPatientSubmit} className="space-y-4">
                <div className="space-y-1"><label className="text-xs font-bold">الاسم الكامل</label><input type="text" required className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm" value={newPatientData.name} onChange={e => setNewPatientData({...newPatientData, name: e.target.value})} /></div>
                <div className="space-y-1"><label className="text-xs font-bold">الهاتف</label><input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm" value={newPatientData.phone} onChange={e => setNewPatientData({...newPatientData, phone: e.target.value})} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1"><label className="text-xs font-bold">العمر</label><input type="number" className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm" value={newPatientData.age} onChange={e => setNewPatientData({...newPatientData, age: e.target.value})} /></div>
                  <div className="space-y-1"><label className="text-xs font-bold">الجنس</label><select className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-3 px-4 text-sm" value={newPatientData.gender} onChange={e => setNewPatientData({...newPatientData, gender: e.target.value as any})}><option value="ذكر">ذكر</option><option value="أنثى">أنثى</option></select></div>
                </div>
                <button type="submit" className="w-full bg-teal-600 text-white py-3.5 rounded-2xl font-bold shadow-lg mt-4">حفظ</button>
             </form>
          </div>
        </div>
      )}

      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-[95%] max-sm rounded-3xl p-8 text-center animate-in zoom-in-95">
             <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle className="w-8 h-8" /></div>
             <h3 className="text-xl font-black mb-2">تأكيد الحذف</h3>
             <p className="text-sm text-slate-500 mb-6">سيتم حذف سجل المريض نهائياً بكافة بياناته.</p>
             <div className="flex gap-3">
                <button onClick={executeDelete} className="flex-1 bg-red-600 text-white py-3 rounded-2xl font-bold text-sm">حذف</button>
                <button onClick={() => setIsDeleteConfirmOpen(false)} className="flex-1 bg-slate-100 dark:bg-slate-700 py-3 rounded-2xl font-bold text-sm">تراجع</button>
             </div>
          </div>
        </div>
      )}

      {isAddConditionModalOpen && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-[95%] max-w-sm rounded-3xl p-8 text-right space-y-4">
             <h3 className="text-lg font-bold">إضافة تنبيه طبي</h3>
             <form onSubmit={handleAddCondition} className="space-y-4">
                <div className="space-y-1"><label className="text-xs font-bold">النوع</label><select className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-2.5 px-4 text-sm" value={newCondition.type} onChange={e => setNewCondition({...newCondition, type: e.target.value})}><option value="حالة مزمنة">حالة مزمنة</option><option value="حساسية">حساسية</option></select></div>
                <div className="space-y-1"><label className="text-xs font-bold">الوصف</label><input type="text" required className="w-full bg-slate-50 dark:bg-slate-900 border rounded-xl py-2.5 px-4 text-sm" value={newCondition.name} onChange={e => setNewCondition({...newCondition, name: e.target.value})} /></div>
                <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold">إضافة</button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientList;
