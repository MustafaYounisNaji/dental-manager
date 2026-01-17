
import React, { useState, useMemo } from 'react';
import { 
  Wallet, 
  TrendingUp, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Search, 
  Plus, 
  DollarSign,
  CreditCard,
  Banknote,
  Repeat,
  X,
  History
} from 'lucide-react';
import { Appointment, Transaction, Patient } from '../types';

interface FinancesProps {
  isDarkMode: boolean;
  appointments: Appointment[];
  transactions: Transaction[];
  patients: Patient[];
  onAddTransaction: (tx: Transaction) => void;
}

const FinancesView: React.FC<FinancesProps> = ({ isDarkMode, appointments, transactions, patients, onAddTransaction }) => {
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
    
    const totalDebt = appointments.reduce((acc, app) => {
      const cost = app.cost || 0;
      const paid = app.paidAmount || 0;
      return acc + (cost - paid);
    }, 0);

    return { totalRevenue, totalReturned, netProfit, totalDebt };
  }, [transactions, appointments]);

  const debtors = useMemo(() => {
    const debtMap = new Map<string, { id: string, name: string, amount: number, lastAppointment: string }>();
    
    appointments.forEach(app => {
      const cost = app.cost || 0;
      const paid = app.paidAmount || 0;
      const debt = cost - paid;
      
      if (debt > 0) {
        const existing = debtMap.get(app.patientId) || { id: app.patientId, name: app.patientName, amount: 0, lastAppointment: app.date };
        debtMap.set(app.patientId, {
          ...existing,
          amount: existing.amount + debt,
          lastAppointment: new Date(app.date) > new Date(existing.lastAppointment) ? app.date : existing.lastAppointment
        });
      }
    });

    return Array.from(debtMap.values()).sort((a, b) => b.amount - a.amount);
  }, [appointments]);

  const filteredTransactions = transactions.filter(t => 
    t.patientName.includes(searchTerm) || t.method.includes(searchTerm)
  );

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
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className={`text-2xl lg:text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-right w-full sm:w-auto`}>الحسابات</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-teal-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-teal-700 transition-all shadow-lg active:scale-95 w-full sm:w-auto justify-center"
        >
          <span>تسجيل دفعة</span>
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="flex justify-center overflow-x-auto no-scrollbar py-2">
        <div className={`flex gap-1 p-1 rounded-2xl ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'} w-full sm:w-auto`}>
          <button 
            onClick={() => setActiveTab('summary')}
            className={`flex-1 sm:flex-none px-4 lg:px-8 py-2.5 rounded-xl text-[10px] lg:text-sm font-bold whitespace-nowrap transition-all ${activeTab === 'summary' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400'}`}
          >
            الملخص
          </button>
          <button 
            onClick={() => setActiveTab('payments')}
            className={`flex-1 sm:flex-none px-4 lg:px-8 py-2.5 rounded-xl text-[10px] lg:text-sm font-bold whitespace-nowrap transition-all ${activeTab === 'payments' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400'}`}
          >
            السجل
          </button>
          <button 
            onClick={() => setActiveTab('debtors')}
            className={`flex-1 sm:flex-none px-4 lg:px-8 py-2.5 rounded-xl text-[10px] lg:text-sm font-bold whitespace-nowrap transition-all ${activeTab === 'debtors' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400'}`}
          >
            المدينين
          </button>
        </div>
      </div>

      {activeTab === 'summary' && (
        <div className="space-y-6 lg:space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            <FinancialStatCard label="الإيرادات" value={formatCurrency(stats.totalRevenue)} icon={TrendingUp} color="text-emerald-500" bg="bg-emerald-50 dark:bg-emerald-500/10" trend="+12%" isDarkMode={isDarkMode} />
            <FinancialStatCard label="الربح" value={formatCurrency(stats.netProfit)} icon={Wallet} color="text-teal-500" bg="bg-teal-50 dark:bg-teal-500/10" trend="+8%" isDarkMode={isDarkMode} />
            <FinancialStatCard label="الديون" value={formatCurrency(stats.totalDebt)} icon={AlertCircle} color="text-orange-500" bg="bg-orange-50 dark:bg-orange-500/10" trend="مستحق" isDarkMode={isDarkMode} />
            <FinancialStatCard label="المرتجع" value={formatCurrency(stats.totalReturned)} icon={Repeat} color="text-red-500" bg="bg-red-50 dark:bg-red-500/10" trend="-2%" isDarkMode={isDarkMode} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 text-right">
             {/* Simplified for mobile */}
             <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
                <h3 className="text-lg font-bold mb-4">آخر العمليات</h3>
                <div className="space-y-3">
                  {transactions.slice(0, 4).map(tx => (
                    <div key={tx.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                      <span className={`font-black text-xs lg:text-sm ${tx.type === 'دفع' ? 'text-emerald-500' : 'text-red-500'}`}>{formatCurrency(tx.amount)}</span>
                      <div className="text-right">
                        <p className="text-xs font-bold truncate max-w-[100px]">{tx.patientName}</p>
                        <p className="text-[10px] text-slate-400">{tx.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
             </div>
             {/* ... similar updates for Debtor list ... */}
          </div>
        </div>
      )}

      {/* Modal Adjustments for mobile */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-[95%] max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95">
             <header className="bg-teal-600 p-5 text-white flex items-center justify-between">
                <h3 className="text-lg font-bold flex items-center gap-2"><Banknote className="w-5 h-5" /> تسجيل دفعة</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl"><X className="w-5 h-5" /></button>
             </header>
             <form onSubmit={handleRecordPayment} className="p-6 space-y-4 text-right">
                <div className="space-y-1">
                  <label className="text-xs font-bold dark:text-slate-300">المريض</label>
                  <select required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-2.5 px-4 text-right text-sm" value={newTx.patientId} onChange={(e) => setNewTx({...newTx, patientId: e.target.value})}>
                    <option value="">-- اختر --</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold dark:text-slate-300">المبلغ</label>
                  <input type="number" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-2.5 px-4 text-right text-sm" value={newTx.amount} onChange={(e) => setNewTx({...newTx, amount: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-teal-600 text-white py-3.5 rounded-2xl font-bold shadow-lg text-sm mt-4">تأكيد</button>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

const FinancialStatCard: React.FC<{ label: string, value: string, icon: any, color: string, bg: string, trend: string, isDarkMode: boolean }> = ({ label, value, icon: Icon, color, bg, trend, isDarkMode }) => (
  <div className={`p-5 rounded-2xl lg:rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} flex items-center justify-between gap-4 w-full`}>
    <div className={`p-3 rounded-xl lg:rounded-2xl ${bg} ${color}`}>
      <Icon className="w-5 h-5 lg:w-6 lg:h-6" />
    </div>
    <div className="text-right min-w-0 flex-1">
      <p className="text-slate-400 text-[10px] lg:text-xs font-bold truncate">{label}</p>
      <p className={`text-base lg:text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} mt-0.5 truncate`}>{value}</p>
    </div>
  </div>
);

export default FinancesView;
