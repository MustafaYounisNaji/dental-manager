
import React, { useState } from 'react';
import { 
  FlaskConical, 
  Search, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Truck, 
  X,
  Calendar,
  User,
  MoreHorizontal
} from 'lucide-react';
import { LabOrder, Patient } from '../types';

interface LabProps {
  isDarkMode: boolean;
  orders: LabOrder[];
  patients: Patient[];
  onAddOrder: (order: LabOrder) => void;
}

const LabView: React.FC<LabProps> = ({ isDarkMode, orders, patients, onAddOrder }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newOrder, setNewOrder] = useState({
    patientId: '',
    labName: '',
    item: '',
    deliveryDate: '',
    cost: ''
  });

  const filteredOrders = orders.filter(o => 
    o.patientName.includes(searchTerm) || o.item.includes(searchTerm) || o.labName.includes(searchTerm)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === newOrder.patientId);
    if (!patient) return;

    const order: LabOrder = {
      id: `lab-${Date.now()}`,
      patientId: patient.id,
      patientName: patient.name,
      labName: newOrder.labName,
      item: newOrder.item,
      status: 'مرسل',
      orderDate: new Date().toISOString().split('T')[0],
      deliveryDate: newOrder.deliveryDate,
      cost: parseFloat(newOrder.cost) || 0
    };

    onAddOrder(order);
    setIsModalOpen(false);
    setNewOrder({ patientId: '', labName: '', item: '', deliveryDate: '', cost: '' });
  };

  const getStatusIcon = (status: LabOrder['status']) => {
    switch (status) {
      case 'مرسل': return <Truck className="w-4 h-4 text-blue-500" />;
      case 'قيد العمل': return <Clock className="w-4 h-4 text-orange-500" />;
      case 'تم الاستلام': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-purple-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-purple-700 transition-all shadow-lg active:scale-95"
        >
          <span>طلب مخبري جديد</span>
          <Plus className="w-5 h-5" />
        </button>
        <h1 className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-right`}>المختبر</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <LabStatCard label="طلبات مرسلة" count={orders.filter(o => o.status === 'مرسل').length} icon={Truck} color="text-blue-500" bg="bg-blue-50 dark:bg-blue-500/10" isDarkMode={isDarkMode} />
        <LabStatCard label="قيد التجهيز" count={orders.filter(o => o.status === 'قيد العمل').length} icon={Clock} color="text-orange-500" bg="bg-orange-50 dark:bg-orange-500/10" isDarkMode={isDarkMode} />
        <LabStatCard label="تم الاستلام" count={orders.filter(o => o.status === 'تم الاستلام').length} icon={CheckCircle2} color="text-emerald-500" bg="bg-emerald-50 dark:bg-emerald-500/10" isDarkMode={isDarkMode} />
      </div>

      <div className={`bg-white dark:bg-slate-800 rounded-3xl border ${isDarkMode ? 'border-slate-700' : 'border-slate-100 shadow-sm'} overflow-hidden`}>
        <div className="p-8 pb-4 flex items-center justify-between">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
            <input
              type="text"
              placeholder="بحث في الطلبات..."
              className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-100'} rounded-xl py-3 pl-10 pr-4 outline-none text-right`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">سجل الطلبات المخبرية</h2>
        </div>

        <div className="p-8 pt-0 overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-50 dark:border-slate-700 text-slate-400 text-sm">
                <th className="px-4 py-4 font-bold">الحالة</th>
                <th className="px-4 py-4 font-bold">التوصيل المتوقع</th>
                <th className="px-4 py-4 font-bold">المختبر</th>
                <th className="px-4 py-4 font-bold">العمل المطلوب</th>
                <th className="px-4 py-4 font-bold">المريض</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {filteredOrders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-4 py-6">
                    <div className="flex items-center justify-end gap-2 text-xs font-bold">
                      <span>{order.status}</span>
                      {getStatusIcon(order.status)}
                    </div>
                  </td>
                  <td className="px-4 py-6 text-sm text-slate-500 dark:text-slate-400 font-bold">{order.deliveryDate}</td>
                  <td className="px-4 py-6 text-sm font-bold text-slate-700 dark:text-slate-200">{order.labName}</td>
                  <td className="px-4 py-6 text-sm font-black text-purple-600">{order.item}</td>
                  <td className="px-4 py-6 font-bold text-slate-800 dark:text-slate-100">{order.patientName}</td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-20 text-slate-400 font-bold">لا توجد طلبات مخبرية حالياً</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Lab Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-purple-600 p-6 text-white flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <FlaskConical className="w-5 h-5" />
                طلب مختبر جديد
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="space-y-2 text-right">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">المريض</label>
                <select 
                  required
                  className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'} rounded-xl py-3 px-4 outline-none text-right`}
                  value={newOrder.patientId}
                  onChange={(e) => setNewOrder({...newOrder, patientId: e.target.value})}
                >
                  <option value="">-- اختر مريض --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 text-right">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">اسم المختبر</label>
                <input 
                  type="text" required
                  className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'} rounded-xl py-3 px-4 outline-none text-right`}
                  value={newOrder.labName}
                  onChange={(e) => setNewOrder({...newOrder, labName: e.target.value})}
                />
              </div>

              <div className="space-y-2 text-right">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">العمل المطلوب (مثال: طقم علوي)</label>
                <input 
                  type="text" required
                  className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'} rounded-xl py-3 px-4 outline-none text-right`}
                  value={newOrder.item}
                  onChange={(e) => setNewOrder({...newOrder, item: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 text-right">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">تاريخ الاستلام</label>
                  <input 
                    type="date" required
                    className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'} rounded-xl py-3 px-4 outline-none text-right`}
                    value={newOrder.deliveryDate}
                    onChange={(e) => setNewOrder({...newOrder, deliveryDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2 text-right">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">التكلفة</label>
                  <input 
                    type="number" required
                    className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'} rounded-xl py-3 px-4 outline-none text-right`}
                    value={newOrder.cost}
                    onChange={(e) => setNewOrder({...newOrder, cost: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4">
                <button type="submit" className="w-full bg-purple-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-purple-700 active:scale-95 transition-all">
                  إرسال الطلب للمختبر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const LabStatCard: React.FC<{ label: string, count: number, icon: any, color: string, bg: string, isDarkMode: boolean }> = ({ label, count, icon: Icon, color, bg, isDarkMode }) => (
  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} flex items-center justify-between`}>
    <div className={`p-4 rounded-2xl ${bg} ${color}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div className="text-right">
      <p className="text-slate-400 text-sm font-bold">{label}</p>
      <p className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{count}</p>
    </div>
  </div>
);

export default LabView;
