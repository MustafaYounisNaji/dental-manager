
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Clock, 
  X,
  User,
  CheckCircle2,
  AlertTriangle,
  Calendar as CalendarIcon,
  Plus,
  Timer
} from 'lucide-react';
import { Appointment, Patient } from '../types';

interface AppointmentsProps {
  patients: Patient[];
  appointments: Appointment[];
  onAddAppointment: (newApp: Appointment) => void;
  externalSelectedDate?: Date;
  initialPatientId?: string;
  workStartHour: number;
  workEndHour: number;
  doctorName: string;
  isDarkMode?: boolean;
}

const Appointments: React.FC<AppointmentsProps> = ({ 
  patients, 
  appointments, 
  onAddAppointment,
  externalSelectedDate,
  initialPatientId,
  workStartHour,
  workEndHour,
  doctorName,
  isDarkMode
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(externalSelectedDate || null);
  const [viewMonth, setViewMonth] = useState(externalSelectedDate || new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{display: string, value: string} | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [newAppointment, setNewAppointment] = useState({
    patientId: initialPatientId || '',
    treatment: '',
    duration: 30,
    doctorName: doctorName,
  });

  const formatDateString = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const formatTimeArabic = (time24: string) => {
    const [hours, minutes] = time24.split(':').map(Number);
    const period = hours >= 12 ? 'م' : 'ص';
    const h12 = hours % 12 || 12;
    return `${h12}:${String(minutes).padStart(2, '0')} ${period}`;
  };

  const getApptColor = (id: string) => {
    const colors = [
      'bg-teal-500', 
      'bg-blue-500', 
      'bg-indigo-500', 
      'bg-purple-500', 
      'bg-orange-500', 
      'bg-pink-500',
      'bg-emerald-500'
    ];
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const timeToMinutes = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 1) % 7; 
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days: (number | null)[] = Array(startOffset).fill(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [viewMonth]);

  const timeSlots = useMemo(() => {
    const slots = [];
    let current = workStartHour * 60;
    const end = workEndHour * 60;
    while (current <= end) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      const timeVal = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      slots.push({ display: formatTimeArabic(timeVal), value: timeVal });
      current += 30;
    }
    return slots;
  }, [workStartHour, workEndHour]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !selectedDate) return;
    
    const dateKey = formatDateString(selectedDate);
    const newStart = timeToMinutes(selectedSlot.value);
    const newEnd = newStart + newAppointment.duration;

    const hasConflict = appointments.some(a => {
      if (a.date !== dateKey) return false;
      const aStart = timeToMinutes(a.time);
      const aEnd = aStart + (a.duration || 30);
      return (newStart < aEnd && newEnd > aStart);
    });
    
    if (hasConflict) {
      setError("عذراً، هذا الوقت يتداخل مع موعد آخر.");
      return;
    }

    const patient = patients.find(p => p.id === newAppointment.patientId);
    if (!patient) return;

    onAddAppointment({
      id: Math.random().toString(36).substr(2, 9),
      patientId: patient.id,
      patientName: patient.name,
      date: dateKey,
      time: selectedSlot.value,
      duration: newAppointment.duration,
      treatment: newAppointment.treatment,
      doctorName: newAppointment.doctorName,
      status: 'مؤكد',
      cost: 0,
      paidAmount: 0,
    });

    setIsModalOpen(false);
    setSelectedSlot(null);
    setError(null);
    setNewAppointment({ ...newAppointment, patientId: '', treatment: '', duration: 30 });
  };

  return (
    <div className={`space-y-6 animate-in fade-in duration-500 font-['Tajawal'] ${isDarkMode ? 'dark' : ''}`} dir="rtl">
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
         <h1 className={`text-3xl font-black ${isDarkMode ? 'text-slate-50' : 'text-slate-800'}`}>جدول المواعيد</h1>
         
         <div className="flex items-center gap-3">
            <button 
              onClick={() => { setSelectedDate(new Date()); setViewMonth(new Date()); }}
              className="flex items-center gap-2 bg-[#119484] text-white px-5 py-2 rounded-xl font-bold shadow-md hover:brightness-110 transition-all active:scale-95"
            >
              <CalendarIcon className="w-4 h-4" />
              <span>اليوم</span>
            </button>

            <div className={`flex items-center ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} border rounded-xl px-2 py-1 shadow-sm transition-colors`}>
              <button onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))} className="p-2 text-slate-400 hover:text-teal-500 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className={`px-4 font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-700'} min-w-[120px] text-center`}>
                {viewMonth.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' })}
              </span>
              <button onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))} className="p-2 text-slate-400 hover:text-teal-500 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
         </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start relative">
        
        {/* Main Calendar Grid */}
        <div className={`flex-1 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} rounded-[2.5rem] border shadow-sm overflow-hidden flex flex-col h-[700px] order-1 lg:order-2 transition-colors`}>
           <div className={`grid grid-cols-7 ${isDarkMode ? 'bg-slate-950/50' : 'bg-[#E6F4F1]'} border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              {['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map((day, i) => (
                <div key={day} className={`py-4 text-center text-sm font-black ${i === 6 ? 'text-red-500' : (isDarkMode ? 'text-teal-400' : 'text-[#119484]')}`}>
                  {day}
                </div>
              ))}
           </div>

           <div className="grid grid-cols-7 flex-1 overflow-y-auto no-scrollbar">
              {calendarDays.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className={`border-l border-b ${isDarkMode ? 'border-slate-800 bg-slate-950/20' : 'border-slate-200 bg-slate-50/20'}`}></div>;
                
                const dateObj = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
                const dateKey = formatDateString(dateObj);
                const isSelected = selectedDate && dateKey === formatDateString(selectedDate);
                const isToday = dateKey === formatDateString(new Date());
                const isFriday = idx % 7 === 6;
                const dayAppts = appointments.filter(a => a.date === dateKey).sort((a,b) => a.time.localeCompare(b.time));

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(dateObj)}
                    className={`relative p-2 border-l border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} flex flex-col items-center group transition-all ${isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'} min-h-[100px] ${isSelected ? (isDarkMode ? 'bg-teal-900/20' : 'bg-[#E6F4F1]') : ''}`}
                  >
                    <div className={`
                      w-8 h-8 lg:w-9 lg:h-9 flex items-center justify-center rounded-xl text-base lg:text-lg font-black transition-all mb-2
                      ${isSelected ? (isDarkMode ? 'border-2 border-teal-400 text-teal-400' : 'border-2 border-[#119484] text-[#119484]') : isToday ? (isDarkMode ? 'bg-teal-500 text-white shadow-lg shadow-teal-900/40' : 'bg-[#119484] text-white shadow-lg') : isFriday ? 'text-red-400' : (isDarkMode ? 'text-slate-200' : 'text-slate-700')}
                    `}>
                      {day}
                    </div>

                    <div className="w-full flex flex-col gap-1 overflow-y-auto no-scrollbar max-h-[100px]">
                      {dayAppts.map(a => (
                        <div 
                          key={a.id} 
                          className={`${getApptColor(a.id)} text-white text-[8px] lg:text-[9px] py-0.5 lg:py-1 px-1.5 rounded-md font-black truncate text-right shadow-sm border border-white/10`}
                        >
                          {a.patientName}
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
           </div>
        </div>

        {/* Schedule Sidebar */}
        {selectedDate && (
          <div className={`w-full lg:w-[400px] ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'} rounded-[2.5rem] border shadow-2xl overflow-hidden flex flex-col h-[700px] animate-in slide-in-from-right-10 duration-500 order-2 lg:order-1 transition-colors`}>
            <div className={`bg-[#119484] ${isDarkMode ? 'bg-teal-700' : ''} p-8 text-white relative shrink-0 transition-colors`}>
               <button onClick={() => setSelectedDate(null)} className="absolute left-6 top-8 text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors">
                 <X className="w-6 h-6" />
               </button>
               <h3 className="text-3xl font-black text-right">
                 {selectedDate.toLocaleDateString('ar-EG', { weekday: 'long' })}
               </h3>
               <p className="text-lg font-medium opacity-90 text-right mt-1">
                 {selectedDate.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}
               </p>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
               {timeSlots.map(slot => {
                 const dateKey = formatDateString(selectedDate);
                 const existing = appointments.find(a => a.date === dateKey && a.time === slot.value);
                 
                 return (
                   <div key={slot.value} className="flex items-center justify-end gap-4 py-0.5">
                     <div className="flex-1">
                       {existing ? (
                         <div className={`${getApptColor(existing.id)} text-white p-4 rounded-[1.5rem] flex items-center justify-between shadow-md animate-in zoom-in-95 border border-white/10`}>
                            <div className="flex items-center gap-3 text-right">
                               <div className="bg-white/20 p-2 rounded-full flex items-center justify-center">
                                 <CheckCircle2 className="w-4 h-4 text-white" />
                               </div>
                               <div>
                                 <p className="text-sm font-black leading-tight">{existing.patientName}</p>
                                 <p className="text-[10px] opacity-80 font-bold mt-0.5">{existing.treatment}</p>
                               </div>
                            </div>
                         </div>
                       ) : (
                         <button 
                           onClick={() => { setSelectedSlot(slot); setIsModalOpen(true); }}
                           className={`flex items-center gap-2 border-2 border-dashed ${isDarkMode ? 'border-slate-800 text-teal-400 hover:bg-slate-800/40' : 'border-[#BCE7E1] text-[#119484] hover:bg-[#F0F9F8]'} px-6 py-3.5 rounded-full w-full text-sm font-bold transition-all justify-center group`}
                         >
                           <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
                           <span>حجز موعد</span>
                         </button>
                       )}
                     </div>
                     <span className={`${isDarkMode ? 'text-slate-300' : 'text-slate-800'} font-black text-sm whitespace-nowrap min-w-[65px] text-left`}>
                       {slot.display}
                     </span>
                   </div>
                 );
               })}
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className={`bg-white dark:bg-slate-900 w-[95%] max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
            <div className={`bg-[#119484] ${isDarkMode ? 'bg-teal-700' : ''} p-8 text-white flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <Clock className="w-7 h-7" />
                <h3 className="text-2xl font-black">حجز موعد {selectedSlot?.display}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-7 h-7" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-8 space-y-6 text-right">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-2xl flex items-center gap-3 border border-red-100 dark:border-red-900/50">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <p className="text-xs font-bold leading-relaxed">{error}</p>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-400 mr-2">المراجع</label>
                <select 
                  required 
                  className={`w-full ${isDarkMode ? 'bg-slate-950 text-slate-100 border-slate-800' : 'bg-slate-50 text-slate-800 border-slate-200'} border rounded-[1.5rem] py-4 px-6 outline-none text-right text-base font-bold appearance-none transition-colors`}
                  value={newAppointment.patientId} 
                  onChange={(e) => setNewAppointment({...newAppointment, patientId: e.target.value})}
                >
                  <option value="">-- اختر مراجع --</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black text-slate-400 mr-2">نوع الإجراء الطبي</label>
                <input 
                  type="text" 
                  placeholder="مثال: حشوة تجميلية" 
                  required 
                  className={`w-full ${isDarkMode ? 'bg-slate-950 text-slate-100 border-slate-800' : 'bg-slate-50 text-slate-800 border-slate-200'} border rounded-[1.5rem] py-4 px-6 text-right text-base font-bold outline-none transition-colors`}
                  value={newAppointment.treatment} 
                  onChange={(e) => setNewAppointment({...newAppointment, treatment: e.target.value})} 
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-black text-slate-400 mr-2">مدة الزيارة</label>
                <div className="relative">
                  <select 
                    className={`w-full ${isDarkMode ? 'bg-slate-950 text-slate-100 border-slate-800' : 'bg-slate-50 text-slate-800 border-slate-200'} border rounded-[1.5rem] py-4 px-6 text-right text-base font-bold outline-none appearance-none transition-colors`}
                    value={newAppointment.duration}
                    onChange={(e) => setNewAppointment({...newAppointment, duration: parseInt(e.target.value)})}
                  >
                    <option value={15}>15 دقيقة</option>
                    <option value={30}>30 دقيقة</option>
                    <option value={45}>45 دقيقة</option>
                    <option value={60}>ساعة كاملة</option>
                  </select>
                  <Timer className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#119484] text-white py-5 rounded-[2rem] font-black shadow-xl text-xl mt-4 hover:brightness-110 transition-all active:scale-95"
              >
                تثبيت الموعد
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
