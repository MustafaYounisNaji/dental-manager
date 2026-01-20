
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  Clock, 
  Calendar as CalendarIcon,
  User,
  Stethoscope,
  MoreVertical,
  ChevronLeft,
  CalendarPlus,
  X
} from 'lucide-react';
import { Appointment, Patient } from '../types';

interface AppointmentListProps {
  appointments: Appointment[];
  patients: Patient[];
  onAdd: (newApp: Appointment) => void;
  onDelete: (id: string) => void;
  isDarkMode?: boolean;
  doctorName: string;
}

const AppointmentList: React.FC<AppointmentListProps> = ({ appointments, patients, onAdd, onDelete, isDarkMode, doctorName }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    treatment: '',
    date: new Date().toISOString().split('T')[0],
    time: '15:00',
    doctorName: doctorName,
    cost: '',
    paidAmount: ''
  });

  // Keep state in sync if doctorName changes in settings
  useEffect(() => {
    setNewAppointment(prev => ({ ...prev, doctorName }));
  }, [doctorName]);

  const filteredAppointments = appointments.filter(app => 
    app.patientName.includes(searchTerm) || app.treatment.includes(searchTerm)
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === newAppointment.patientId);
    if (!patient) return;

    const appointment: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: patient.id,
      patientName: patient.name,
      date: newAppointment.date,
      time: newAppointment.time,
      treatment: newAppointment.treatment,
      doctorName: newAppointment.doctorName,
      status: 'مؤكد',
      cost: newAppointment.cost ? parseFloat(newAppointment.cost) : 0,
      paidAmount: newAppointment.paidAmount ? parseFloat(newAppointment.paidAmount) : 0,
    };

    onAdd(appointment);
    setIsAddModalOpen(false);
    setNewAppointment({
      patientId: '',
      treatment: '',
      date: new Date().toISOString().split('T')[0],
      time: '15:00',
      doctorName: doctorName,
      cost: '',
      paidAmount: ''
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'تم': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'مؤكد': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'انتظار': return 'bg-orange-50 text-orange-600 border-orange-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
         <h1 className={`text-2xl lg:text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-right w-full sm:w-auto`}>سجل المواعيد</h1>
         <button 
           onClick={() => setIsAddModalOpen(true)}
           className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition-all shadow-md active:scale-95 font-bold text-sm w-full sm:w-auto justify-center"
         >
           <span>تسجيل موعد جديد</span>
           <CalendarPlus className="w-5 h-5" />
         </button>
      </div>

      <div className={`rounded-3xl shadow-sm border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} overflow-hidden`}>
        <div className="p-4 lg:p-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
            <input
              type="text"
              placeholder="بحث باسم المريض أو الإجراء..."
              className={`w-full ${isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-100 text-slate-600'} rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-teal-100 outline-none transition-all text-right font-medium`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <span className="text-sm font-bold">إجمالي المواعيد: {filteredAppointments.length}</span>
            <CalendarIcon className="w-5 h-5 text-teal-600" />
          </div>
        </div>

        <div className="p-4 lg:p-8 pt-0 overflow-x-auto no-scrollbar">
          <table className="w-full text-right border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-50 dark:border-slate-700 text-slate-400 text-xs font-black uppercase tracking-widest">
                <th className="px-4 py-5 text-right">المريض</th>
                <th className="px-4 py-5 text-right">الوقت والتاريخ</th>
                <th className="px-4 py-5 text-right">نوع الإجراء</th>
                <th className="px-4 py-5 text-right">الطبيب المعالج</th>
                <th className="px-4 py-5 text-right">الحالة</th>
                <th className="px-4 py-5 text-left">التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {filteredAppointments.length > 0 ? filteredAppointments.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-all group">
                  <td className="px-4 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-500/10 flex items-center justify-center text-teal-600 font-black text-sm">
                        {app.patientName.charAt(0)}
                      </div>
                      <span className={`font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-800'} text-base`}>{app.patientName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <div className="flex flex-col items-start gap-1">
                       <div className={`flex items-center gap-1.5 ${isDarkMode ? 'text-slate-200' : 'text-slate-700'} font-black`}>
                          <Clock className="w-3.5 h-3.5 text-teal-500" />
                          <span>{app.time}</span>
                       </div>
                       <span className="text-[10px] text-slate-400 font-bold">{app.date}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                       <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{app.treatment}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <div className="flex items-center gap-2 text-slate-500">
                       <Stethoscope className="w-4 h-4 text-slate-300" />
                       <span className="text-sm font-medium">{app.doctorName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black border ${getStatusStyle(app.status)}`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-6 text-left">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => onDelete(app.id)}
                        className="p-2.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all border border-transparent hover:border-red-100"
                        title="حذف الموعد"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                      <button 
                        className="p-2.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all border border-transparent hover:border-slate-200"
                        title="تعديل الموعد"
                      >
                        <Edit2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center py-24">
                    <div className="flex flex-col items-center justify-center text-slate-300 gap-3">
                       <CalendarIcon className="w-16 h-16 opacity-10" />
                       <p className="font-black text-lg">لا توجد مواعيد مسجلة حالياً</p>
                       <p className="text-xs font-bold text-slate-400">حاول تغيير كلمة البحث أو إضافة موعد جديد</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Appointment Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-[95%] max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="bg-teal-600 p-5 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">تسجيل موعد جديد</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 lg:p-8 space-y-4">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">المريض</label>
                <select required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 outline-none text-right text-sm font-bold" value={newAppointment.patientId} onChange={(e) => setNewAppointment({...newAppointment, patientId: e.target.value})}>
                  <option value="">-- اختر مريض --</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">نوع الإجراء</label>
                <input type="text" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right text-sm font-bold" value={newAppointment.treatment} onChange={(e) => setNewAppointment({...newAppointment, treatment: e.target.value})} placeholder="مثال: حشو تجميلي" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">التاريخ</label>
                  <input type="date" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right text-sm" value={newAppointment.date} onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})} />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">الوقت</label>
                  <input type="time" required className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 rounded-xl py-3 px-4 text-right text-sm" value={newAppointment.time} onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})} />
                </div>
              </div>
              <button type="submit" className="w-full bg-teal-600 text-white py-4 rounded-2xl font-black shadow-lg text-sm mt-4 hover:bg-teal-700 active:scale-95 transition-all">تأكيد حجز الموعد</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentList;
