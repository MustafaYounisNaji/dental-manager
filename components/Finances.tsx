
import React, { useState, useMemo } from 'react';
import { 
  Wallet, 
  TrendingUp, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Search, 
  Plus, 
  Filter,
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

  const handleCollectFromDebtor = (debtorId: string) => {
    setNewTx({ ...newTx, patientId: debtorId });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-teal-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-teal-700 transition-all shadow-lg active:scale-95"
        >
          <span>تسجيل دفعة</span>
          <Plus className="w-5 h-5" />
        </button>
        <h1 className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-right`}>الحسابات المالية</h1>
      </div>

      <div className="flex justify-center">
        <div className={`flex gap-2 p-1 rounded-2xl ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
          <button 
            onClick={() => setActiveTab('summary')}
            className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'summary' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            الملخص العام
          </button>
          <button 
            onClick={() => setActiveTab('payments')}
            className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'payments' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            سجل المدفوعات
          </button>
          <button 
            onClick={() => setActiveTab('debtors')}
            className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'debtors' ? 'bg-white dark:bg-slate-700 text-teal-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            إدارة المدينين
          </button>
        </div>
      </div>

      {activeTab === 'summary' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FinancialStatCard label="إجمالي الإيرادات" value={formatCurrency(stats.totalRevenue)} icon={TrendingUp} color="text-emerald-500" bg="bg-emerald-50 dark:bg-emerald-500/10" trend="+12%" isDarkMode={isDarkMode} />
            <FinancialStatCard label="صافي الربح" value={formatCurrency(stats.netProfit)} icon={Wallet} color="text-teal-500" bg="bg-teal-50 dark:bg-teal-500/10" trend="+8%" isDarkMode={isDarkMode} />
            <FinancialStatCard label="إجمالي الديون" value={formatCurrency(stats.totalDebt)} icon={AlertCircle} color="text-orange-500" bg="bg-orange-50 dark:bg-orange-500/10" trend="مستحق" isDarkMode={isDarkMode} />
            <FinancialStatCard label="المرتجع" value={formatCurrency(stats.totalReturned)} icon={Repeat} color="text-red-500" bg="bg-red-50 dark:bg-red-500/10" trend="-2%" isDarkMode={isDarkMode} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
              <div className="flex items-center justify-between mb-6">
                <button onClick={() => setActiveTab('payments')} className="text-teal-600 text-sm font-bold hover:underline">عرض الكل</button>
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>آخر العمليات</h3>
              </div>
              <div className="space-y-4">
                {transactions.slice(0, 5).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${tx.type === 'دفع' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500' : 'bg-red-50 dark:bg-red-500/10 text-red-500'}`}>
                        {tx.type === 'دفع' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{tx.patientName}</p>
                        <p className="text-[10px] text-slate-400">{tx.date} • {tx.method}</p>
                      </div>
                    </div>
                    <span className={`font-black ${tx.type === 'دفع' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {tx.type === 'دفع' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
              <div className="flex items-center justify-between mb-6">
                <button onClick={() => setActiveTab('debtors')} className="text-teal-600 text-sm font-bold hover:underline">عرض الكل</button>
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>أكبر المدينين</h3>
              </div>
              <div className="space-y-4">
                {debtors.slice(0, 5).map((debtor, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-black text-slate-500">
                        {debtor.name.charAt(0)}
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{debtor.name}</p>
                        <p className="text-[10px] text-slate-400">آخر موعد: {debtor.lastAppointment}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-black text-orange-500">{formatCurrency(debtor.amount)}</span>
                      <button 
                        onClick={() => handleCollectFromDebtor(debtor.id)}
                        className="text-[10px] bg-teal-500/10 text-teal-600 px-2 py-1 rounded-md font-bold hover:bg-teal-500/20"
                      >
                        تحصيل
                      </button>
                    </div>
                  </div>
                ))}
                {debtors.length === 0 && <p className="text-center py-10 text-slate-400 font-bold">لا يوجد مدينون حالياً</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className={`bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden`}>
          <div className="p-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
              <input
                type="text"
                placeholder="بحث في المدفوعات..."
                className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-100 text-slate-600'} rounded-xl py-3 pl-10 pr-4 outline-none transition-all text-right`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-teal-600" />
              <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-700'}`}>سجل المدفوعات الكامل</h2>
            </div>
          </div>
          <div className="p-8 pt-0 overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-50 dark:border-slate-700 text-slate-400 text-sm">
                  <th className="px-4 py-4 font-bold">المبلغ</th>
                  <th className="px-4 py-4 font-bold">طريقة الدفع</th>
                  <th className="px-4 py-4 font-bold">التاريخ</th>
                  <th className="px-4 py-4 font-bold">المريض</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                {filteredTransactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className={`px-4 py-6 font-black ${tx.type === 'دفع' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className={`px-4 py-6 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      <div className="flex items-center justify-end gap-2">
                        <span>{tx.method}</span>
                        {tx.method === 'نقدي' ? <Banknote className="w-4 h-4" /> : tx.method === 'بطاقة' ? <CreditCard className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
                      </div>
                    </td>
                    <td className={`px-4 py-6 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{tx.date}</td>
                    <td className={`px-4 py-6 font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{tx.patientName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'debtors' && (
        <div className={`bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden`}>
          <div className="p-8">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-700'} mb-6 text-right`}>قائمة المدينين المستحقين</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {debtors.map((debtor, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-black">
                      {debtor.name.charAt(0)}
                    </div>
                    <div className="text-right">
                      <p className={`font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{debtor.name}</p>
                      <p className="text-xs text-slate-400">آخر زيارة: {debtor.lastAppointment}</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <button 
                      onClick={() => handleCollectFromDebtor(debtor.id)}
                      className="text-xs bg-teal-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-teal-700 transition-colors shadow-sm active:scale-95"
                    >
                      تحصيل المبلغ
                    </button>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-bold">المبلغ المستحق</p>
                      <p className="text-lg font-black text-orange-500">{formatCurrency(debtor.amount)}</p>
                    </div>
                  </div>
                </div>
              ))}
              {debtors.length === 0 && (
                 <div className="col-span-full py-20 text-center text-slate-400 font-bold">
                   لا يوجد مبالغ مستحقة حالياً
                 </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-teal-600 p-6 text-white flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Banknote className="w-5 h-5" />
                تسجيل دفعة جديدة
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleRecordPayment} className="p-8 space-y-5">
              <div className="space-y-2 text-right">
                <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>المريض</label>
                <select 
                  required
                  className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'} rounded-xl py-3 px-4 outline-none transition-all text-right`}
                  value={newTx.patientId}
                  onChange={(e) => setNewTx({...newTx, patientId: e.target.value})}
                >
                  <option value="">-- اختر مريض --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 text-right">
                <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>المبلغ (د.ع)</label>
                <input 
                  type="number" 
                  required
                  placeholder="0"
                  className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'} rounded-xl py-3 px-4 outline-none transition-all text-right`}
                  value={newTx.amount}
                  onChange={(e) => setNewTx({...newTx, amount: e.target.value})}
                />
              </div>

              <div className="space-y-2 text-right">
                <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>طريقة الدفع</label>
                <div className="grid grid-cols-3 gap-2">
                  {['نقدي', 'بطاقة', 'تحويل'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setNewTx({...newTx, method: m as any})}
                      className={`py-2 rounded-xl text-xs font-bold transition-all border ${newTx.method === m ? 'bg-teal-600 border-teal-600 text-white' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-right">
                <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>ملاحظات</label>
                <textarea 
                  placeholder="أضف ملاحظات إضافية هنا..."
                  className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'} rounded-xl py-3 px-4 outline-none transition-all text-right h-24`}
                  value={newTx.note}
                  onChange={(e) => setNewTx({...newTx, note: e.target.value})}
                />
              </div>

              <div className="pt-4">
                <button type="submit" className="w-full bg-teal-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-teal-700 active:scale-95 transition-all">
                  تأكيد الدفع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const FinancialStatCard: React.FC<{ label: string, value: string, icon: any, color: string, bg: string, trend: string, isDarkMode: boolean }> = ({ label, value, icon: Icon, color, bg, trend, isDarkMode }) => (
  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} space-y-4`}>
    <div className="flex items-center justify-between">
      <div className={`p-3 rounded-2xl ${bg} ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${color} ${bg}`}>{trend}</span>
    </div>
    <div className="text-right">
      <p className="text-slate-400 text-xs font-bold">{label}</p>
      <p className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} mt-1`}>{value}</p>
    </div>
  </div>
);

export default FinancesView;
