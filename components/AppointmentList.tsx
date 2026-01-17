
import React, { useState } from 'react';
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
  ChevronLeft
} from 'lucide-react';
import { Appointment } from '../types';

interface AppointmentListProps {
  appointments: Appointment[];
  onDelete: (id: string) => void;
}

const AppointmentList: React.FC<AppointmentListProps> = ({ appointments, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAppointments = appointments.filter(app => 
    app.patientName.includes(searchTerm) || app.treatment.includes(searchTerm)
  );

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
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-2 text-slate-400 text-sm font-bold">
            <Filter className="w-4 h-4" />
            <span>تصفية وعرض المواعيد</span>
         </div>
         <h1 className="text-3xl font-black text-slate-800 text-right pr-2">سجل المواعيد</h1>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
            <input
              type="text"
              placeholder="بحث باسم المريض أو الإجراء..."
              className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-teal-100 outline-none transition-all text-right text-slate-600 font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <span className="text-sm font-bold">إجمالي المواعيد: {filteredAppointments.length}</span>
            <CalendarIcon className="w-5 h-5 text-teal-600" />
          </div>
        </div>

        <div className="p-8 pt-0 overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-50 text-slate-400 text-xs font-black uppercase tracking-widest">
                <th className="px-4 py-5 text-right">المريض</th>
                <th className="px-4 py-5 text-right">الوقت والتاريخ</th>
                <th className="px-4 py-5 text-right">نوع الإجراء</th>
                <th className="px-4 py-5 text-right">الطبيب المعالج</th>
                <th className="px-4 py-5 text-right">الحالة</th>
                <th className="px-4 py-5 text-left">التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredAppointments.length > 0 ? filteredAppointments.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/80 transition-all group">
                  <td className="px-4 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center text-teal-600 font-black text-sm">
                        {app.patientName.charAt(0)}
                      </div>
                      <span className="font-black text-slate-800 text-base">{app.patientName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <div className="flex flex-col items-start gap-1">
                       <div className="flex items-center gap-1.5 text-slate-700 font-black">
                          <Clock className="w-3.5 h-3.5 text-teal-500" />
                          <span>{app.time}</span>
                       </div>
                       <span className="text-[10px] text-slate-400 font-bold">{app.date}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                       <span className="text-sm font-bold text-slate-700">{app.treatment}</span>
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
                    <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onDelete(app.id)}
                        className="p-2.5 text-red-400 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                        title="حذف الموعد"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                      <button 
                        className="p-2.5 text-slate-400 hover:bg-slate-100 rounded-xl transition-all border border-transparent hover:border-slate-200"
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
      
      {/* Footer Info */}
      <div className="flex items-center justify-between px-4 text-[10px] text-slate-400 font-bold">
         <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
               <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
               <span>تم العلاج</span>
            </div>
            <div className="flex items-center gap-1.5">
               <div className="w-2 h-2 rounded-full bg-blue-500"></div>
               <span>موعد مؤكد</span>
            </div>
            <div className="flex items-center gap-1.5">
               <div className="w-2 h-2 rounded-full bg-orange-500"></div>
               <span>في الانتظار</span>
            </div>
         </div>
         <p>آخر تحديث: {new Date().toLocaleTimeString('en-US')}</p>
      </div>
    </div>
  );
};

export default AppointmentList;
