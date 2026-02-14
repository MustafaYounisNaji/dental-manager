
import React, { useState, useMemo } from 'react';
import { 
  Wallet, 
  TrendingUp, 
  AlertCircle, 
  Search, 
  Plus, 
  Banknote, 
  Repeat, 
  X,
  User,
  ExternalLink,
  ChevronLeft
} from 'lucide-react';
import { Appointment, Transaction, Patient } from '../types';

interface FinancesProps {
  isDarkMode: boolean;
  appointments: Appointment[];
  transactions: Transaction[];
  patients: Patient[];
  onAddTransaction: (tx: Transaction) => void;
  onOpenPatientProfile?: (patientId: string) => void;
}

const FinancesView: React.FC<FinancesProps> = ({ 
  isDarkMode, 
  appointments, 
  transactions, 
  patients, 
  onAddTransaction,
  onOpenPatientProfile 
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'payments' | 'debtors'>('summary');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newTx, setNewTx] = useState({
    patientId: '',
    amount: '',
    method: 'نقدي' as Transaction['method'],
    note: ''
  });

  const formatCurrency = (val: number) => {
    return val.toLocaleString('en-US') + ' د.ع';
  };

  const stats = useMemo(() => {
    const totalRevenue = transactions.filter(t => t.type === 'دفع').reduce((acc, t) => acc + t.amount, 0);
    const totalReturned = transactions.filter(t => t.type === 'مرتجع').reduce((acc, t) => acc + t.amount, 0);
    const netProfit = totalRevenue - totalReturned;
    
    // Calculate debt from two sources:
    // 1. Appointments with remaining balances
    const apptDebt = appointments.reduce((acc, app) => acc + ((app.cost || 0) - (app.paidAmount || 0)), 0);
    
    // 2. Patient treatment history (registered via tooth chart)
    const directTreatmentDebt = patients.reduce((acc, p) => {
      return acc + p.pastTreatments.reduce((pAcc, t) => pAcc + (t.remainingAmount || 0), 0);
    }, 0);

    const totalDebt = apptDebt + directTreatmentDebt;

    return { totalRevenue, totalReturned, netProfit, totalDebt };
  }, [transactions, appointments, patients]);

  const debtors = useMemo(() => {
    const debtMap = new Map<string, { id: string, name: string, amount: number, lastDate: string }>();
    
    // Source 1: Appointments
    appointments.forEach(app => {
      const debt = (app.cost || 0) - (app.paidAmount || 0);
      if (debt > 0) {
        const existing = debtMap.get(app.patientId) || { id: app.patientId, name: app.patientName, amount: 0, lastDate: app.date };
        debtMap.set(app.patientId, {
          ...existing,
          amount: existing.amount + debt,
          lastDate: new Date(app.date) > new Date(existing.lastDate) ? app.date : existing.lastDate
        });
      }
    });

    // Source 2: Direct treatments
    patients.forEach(p => {
      p.pastTreatments.forEach(t => {
        if ((t.remainingAmount || 0) > 0) {
          const existing = debtMap.get(p.id) || { id: p.id, name: p.name, amount: 0, lastDate: t.date };
          debtMap.set(p.id, {
            ...existing,
            amount: existing.amount + (t.remainingAmount || 0),
            lastDate: new Date(t.date) > new Date(existing.lastDate) ? t.date : existing.lastDate
          });
        }
      });
    });

    return Array.from(debtMap.values())
      .filter(d => d.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [appointments, patients]);

  const filteredTransactions = transactions
    .filter(t => t.patientName.includes(searchTerm) || t.method.includes(searchTerm))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === newTx.patientId);
    if (!patient || !newTx.amount) return;

    const transaction: Transaction = {
      id: `tx-${Date.now()}`,
      patientId: patient.id,
      patientName: patient.name,
      amount: parseFloat(newTx.amount),
      date: new Date().toISOString().split('T')[0],
      type: 'دفع',
      method: newTx.method,
      note: newTx.note
    };

    onAddTransaction(transaction);
    setIsModalOpen(false);
    setNewTx({ patientId: '', amount: '', method: 'نقدي', note: '' });
  };

  return (
    <div className={`space-y-6 lg:space-y-8 animate-in fade-in duration-500 font-['Tajawal'] ${isDarkMode ? 'dark' : ''}`} dir="rtl">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className={`text-2xl lg:text-3xl font-black ${isDarkMode ? 'text-slate-50' : 'text-slate-800'} text-right w-full sm:w-auto`}>الحسابات والفوترة</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#119484] text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:brightness-110 transition-all shadow-lg active:scale-95 w-full sm:w-auto justify-center"
        >
          <Plus className="w-5 h-5" />
          <span>تسجيل دفعة واردة</span>
        </button>
      </div>

      <div className="flex justify-center overflow-x-auto no-scrollbar py-2">
        <div className={`flex gap-1 p-1.5 rounded-2xl ${isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-slate-100'} w-full sm:w-auto`}>
          {[
            { id: 'summary', label: 'ملخص مالي', icon: Wallet },
            { id: 'payments', label: 'سجل العمليات', icon: TrendingUp },
            { id: 'debtors', label: 'قائمة الديون', icon: AlertCircle }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-black transition-all ${activeTab === tab.id ? 'bg-white dark:bg-slate-800 text-[#119484] shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'summary' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            <FinancialStatCard label="إجمالي الإيرادات" value={formatCurrency(stats.totalRevenue)} icon={TrendingUp} color="text-emerald-500" bg="bg-emerald-50 dark:bg-emerald-500/10" isDarkMode={isDarkMode} />
            <FinancialStatCard label="صافي الربح" value={formatCurrency(stats.netProfit)} icon={Wallet} color="text-teal-500" bg="bg-teal-50 dark:bg-teal-500/10" isDarkMode={isDarkMode} />
            <FinancialStatCard label="ديون مستحقة" value={formatCurrency(stats.totalDebt)} icon={AlertCircle} color="text-red-500" bg="bg-red-50 dark:bg-red-500/10" isDarkMode={isDarkMode} />
            <FinancialStatCard label="مبالغ مسترجعة" value={formatCurrency(stats.totalReturned)} icon={Repeat} color="text-orange-500" bg="bg-orange-50 dark:bg-orange-500/10" isDarkMode={isDarkMode} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
             <div className={`p-8 rounded-[2.5rem] border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'} space-y-6`}>
                <div className="flex items-center justify-between">
                   <h3 className="text-lg font-black dark:text-slate-50">أحدث المقبوضات</h3>
                   <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="space-y-4">
                  {transactions.filter(t => t.type === 'دفع').slice(0, 5).map(tx => (
                    <div key={tx.id} className={`flex items-center justify-between p-4 rounded-2xl ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                      <span className="font-black text-[#119484]">{formatCurrency(tx.amount)}</span>
                      <div className="text-right">
                        <p className="text-sm font-black dark:text-slate-100">{tx.patientName}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{tx.date} • {tx.method}</p>
                      </div>
                    </div>
                  ))}
                  {transactions.length === 0 && <p className="text-center py-10 text-slate-400 font-bold">لا توجد سجلات بعد</p>}
                </div>
             </div>

             <div className={`p-8 rounded-[2.5rem] border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'} space-y-6`}>
                <div className="flex items-center justify-between">
                   <h3 className="text-lg font-black dark:text-slate-50">أكبر المدينين</h3>
                   <AlertCircle className="w-5 h-5 text-red-500" />
                </div>
                <div className="space-y-4">
                  {debtors.slice(0, 5).map(debtor => (
                    <div key={debtor.id} className={`flex items-center justify-between p-4 rounded-2xl ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                      <div className="flex items-center gap-3">
                         <span className="font-black text-red-500">{formatCurrency(debtor.amount)}</span>
                         <button 
                           onClick={() => onOpenPatientProfile?.(debtor.id)}
                           className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm text-slate-400 hover:text-[#119484] transition-colors"
                           title="فتح الملف الطبي"
                         >
                           <ExternalLink className="w-4 h-4" />
                         </button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black dark:text-slate-100">{debtor.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold">آخر إجراء: {debtor.lastDate}</p>
                      </div>
                    </div>
                  ))}
                  {debtors.length === 0 && <p className="text-center py-10 text-slate-400 font-bold">لا يوجد مراجعون مدينون حالياً</p>}
                </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className={`bg-white dark:bg-slate-900 rounded-[2.5rem] border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'} shadow-sm overflow-hidden`}>
           <div className="p-8 border-b dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-96">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                 <input 
                   type="text" 
                   placeholder="ابحث باسم المريض أو الوسيلة..."
                   className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-none'} rounded-2xl py-3.5 pl-10 pr-4 outline-none text-right text-sm font-bold`}
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                 />
              </div>
              <h2 className="text-lg font-black dark:text-slate-100">سجل المدفوعات التاريخي</h2>
           </div>
           <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-right border-collapse">
                 <thead>
                    <tr className={`border-b ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50'} text-slate-400 text-[10px] font-black uppercase tracking-wider`}>
                       <th className="px-8 py-5">المريض</th>
                       <th className="px-8 py-5">التاريخ</th>
                       <th className="px-8 py-5">النوع</th>
                       <th className="px-8 py-5">الوسيلة</th>
                       <th className="px-8 py-5">المبلغ</th>
                       <th className="px-8 py-5">ملاحظات</th>
                    </tr>
                 </thead>
                 <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
                    {filteredTransactions.map(tx => (
                       <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="px-8 py-5">
                             <span className="font-black text-sm dark:text-slate-100">{tx.patientName}</span>
                          </td>
                          <td className="px-8 py-5 text-xs font-bold text-slate-500 dark:text-slate-400">{tx.date}</td>
                          <td className="px-8 py-5">
                             <span className={`px-3 py-1 rounded-lg text-[10px] font-black ${tx.type === 'دفع' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                {tx.type}
                             </span>
                          </td>
                          <td className="px-8 py-5 text-xs font-bold text-slate-500 dark:text-slate-400">{tx.method}</td>
                          <td className={`px-8 py-5 font-black ${tx.type === 'دفع' ? 'text-[#119484]' : 'text-red-500'}`}>
                             {formatCurrency(tx.amount)}
                          </td>
                          <td className="px-8 py-5 text-xs font-bold text-slate-400 truncate max-w-[200px]">{tx.note || '-'}</td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {activeTab === 'debtors' && (
        <div className={`bg-white dark:bg-slate-900 rounded-[2.5rem] border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'} shadow-sm overflow-hidden`}>
           <div className="p-8 border-b dark:border-slate-800 flex items-center justify-between">
              <span className="bg-red-100 text-red-700 px-4 py-1 rounded-full text-xs font-black">إجمالي الديون: {formatCurrency(stats.totalDebt)}</span>
              <h2 className="text-lg font-black dark:text-slate-100">سجل الديون المستحقة</h2>
           </div>
           <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-right border-collapse">
                 <thead>
                    <tr className={`border-b ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50'} text-slate-400 text-[10px] font-black uppercase tracking-wider`}>
                       <th className="px-8 py-5">اسم المراجع</th>
                       <th className="px-8 py-5">آخر زيارة</th>
                       <th className="px-8 py-5">إجمالي المتبقي</th>
                       <th className="px-8 py-5 text-left">إجراءات</th>
                    </tr>
                 </thead>
                 <tbody className={`divide-y ${isDarkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
                    {debtors.map(debtor => (
                       <tr key={debtor.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                   <User className="w-5 h-5" />
                                </div>
                                <span className="font-black text-sm dark:text-slate-100">{debtor.name}</span>
                             </div>
                          </td>
                          <td className="px-8 py-5 text-xs font-bold text-slate-500 dark:text-slate-400">{debtor.lastDate}</td>
                          <td className="px-8 py-5 font-black text-red-500">{formatCurrency(debtor.amount)}</td>
                          <td className="px-8 py-5 text-left">
                             <button 
                               onClick={() => onOpenPatientProfile?.(debtor.id)}
                               className="inline-flex items-center gap-2 px-4 py-2 bg-[#119484]/10 text-[#119484] rounded-xl text-xs font-black hover:bg-[#119484] hover:text-white transition-all"
                             >
                                <span>فتح الملف المالي</span>
                                <ChevronLeft className="w-4 h-4" />
                             </button>
                          </td>
                       </tr>
                    ))}
                    {debtors.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-24 text-slate-400 font-bold">لا يوجد مراجعون مدينون</td>
                      </tr>
                    )}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className={`bg-white dark:bg-slate-900 w-[95%] max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 border ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
             <header className="bg-[#119484] p-8 text-white flex items-center justify-between">
                <h3 className="text-xl font-black">تسجيل دفعة جديدة</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl"><X className="w-6 h-6" /></button>
             </header>
             <form onSubmit={handleRecordPayment} className="p-8 space-y-6 text-right">
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-400 mr-2">المراجع</label>
                  <select required className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-black outline-none appearance-none`} value={newTx.patientId} onChange={(e) => setNewTx({...newTx, patientId: e.target.value})}>
                    <option value="">-- اختر مراجع --</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                     <label className="text-xs font-black text-slate-400 mr-2">المبلغ</label>
                     <input type="number" required className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newTx.amount} onChange={(e) => setNewTx({...newTx, amount: e.target.value})} />
                   </div>
                   <div className="space-y-1">
                     <label className="text-xs font-black text-slate-400 mr-2">الوسيلة</label>
                     <select className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-black outline-none`} value={newTx.method} onChange={(e) => setNewTx({...newTx, method: e.target.value as any})}>
                        <option value="نقدي">نقدي</option>
                        <option value="بطاقة">بطاقة</option>
                        <option value="تحويل">تحويل</option>
                     </select>
                   </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-400 mr-2">ملاحظات (اختياري)</label>
                  <textarea className={`w-full ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'} border rounded-2xl py-4 px-6 text-sm font-bold h-24 outline-none`} value={newTx.note} onChange={(e) => setNewTx({...newTx, note: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-[#119484] text-white py-5 rounded-[2rem] font-black shadow-lg hover:brightness-110 active:scale-95 transition-all text-lg mt-4">تأكيد العملية المالية</button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

const FinancialStatCard: React.FC<{ label: string, value: string, icon: any, color: string, bg: string, isDarkMode: boolean }> = ({ label, value, icon: Icon, color, bg, isDarkMode }) => (
  <div className={`p-6 rounded-[2rem] border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'} flex items-center justify-between gap-4 w-full`}>
    <div className={`p-4 rounded-2xl ${bg} ${color}`}>
      <Icon className="w-7 h-7" />
    </div>
    <div className="text-right min-w-0 flex-1">
      <p className="text-slate-400 text-xs font-black truncate">{label}</p>
      <p className={`text-lg lg:text-xl font-black ${isDarkMode ? 'text-slate-50' : 'text-slate-800'} mt-1 truncate`}>{value}</p>
    </div>
  </div>
);

export default FinancesView;
