
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronRight, 
  ChevronLeft, 
  Clock, 
  Plus, 
  X,
  ChevronDown,
  Banknote,
  User,
  CheckCircle2
} from 'lucide-react';
import { Appointment, Patient } from '../types';

interface AppointmentsProps {
  patients: Patient[];
  appointments: Appointment[];
  onAddAppointment: (newApp: Appointment) => void;
  externalSelectedDate?: Date;
  externalTriggerModal?: boolean;
  onModalHandled?: () => void;
  initialPatientId?: string;
  workStartHour: number;
  workEndHour: number;
}

const Appointments: React.FC<AppointmentsProps> = ({ 
  patients, 
  appointments, 
  onAddAppointment,
  externalSelectedDate,
  externalTriggerModal,
  onModalHandled,
  initialPatientId,
  workStartHour,
  workEndHour
}) => {
  const [selectedDate, setSelectedDate] = useState(externalSelectedDate || new Date());
  const [viewMonth, setViewMonth] = useState(externalSelectedDate || new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  
  const [newAppointment, setNewAppointment] = useState({
    patientId: initialPatientId || '',
    treatment: '',
    doctorName: 'د. علي الكرخي',
    cost: '',
    paidAmount: ''
  });

  useEffect(() => {
    if (initialPatientId) {
      setNewAppointment(prev => ({ ...prev, patientId: initialPatientId }));
    }
  }, [initialPatientId]);

  const timeSlots = useMemo(() => {
    const slots = [];
    let start = workStartHour * 60; 
    const end = workEndHour * 60; 
    while (start <= end) {
      const h = Math.floor(start / 60);
      const m = start % 60;
      const period = h >= 12 ? 'PM' : 'AM';
      let displayH = h > 12 ? h - 12 : h;
      if (displayH === 0) displayH = 12;
      slots.push(`${displayH}:${m === 0 ? '00' : m} ${period}`);
      start += 30;
    }
    return slots;
  }, [workStartHour, workEndHour]);

  useEffect(() => {
    if (externalSelectedDate) {
      setSelectedDate(externalSelectedDate);
      setViewMonth(new Date(externalSelectedDate.getFullYear(), externalSelectedDate.getMonth(), 1));
    }
  }, [externalSelectedDate]);

  useEffect(() => {
    if (externalTriggerModal) {
      if (onModalHandled) onModalHandled();
    }
  }, [externalTriggerModal, onModalHandled]);

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const calendarDays = useMemo(() => {
    const totalDays = daysInMonth(viewMonth);
    const firstDay = firstDayOfMonth(viewMonth); 
    const shiftedFirstDay = (firstDay + 1) % 7;
    
    const days = [];
    for (let i = 0; i < shiftedFirstDay; i++) days.push(null);
    for (let i = 1; i <= totalDays; i++) days.push(i);
    return days;
  }, [viewMonth]);

  const handlePrevMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1));
  const handleNextMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1));

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    const patient = patients.find(p => p.id === newAppointment.patientId);
    if (!patient) return;

    const appointment: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: patient.id,
      patientName: patient.name,
      date: selectedDate.toISOString().split('T')[0],
      time: selectedSlot,
      treatment: newAppointment.treatment,
      doctorName: newAppointment.doctorName,
      status: 'مؤكد',
      cost: newAppointment.cost ? parseFloat(newAppointment.cost) : 0,
      paidAmount: newAppointment.paidAmount ? parseFloat(newAppointment.paidAmount) : 0,
    };

    onAddAppointment(appointment);
    setIsModalOpen(false);
    setSelectedSlot(null);
    setNewAppointment({ patientId: '', treatment: '', doctorName: 'د. علي الكرخي', cost: '', paidAmount: '' });
  };

  const getDayAppointments = (day: number) => {
    const d = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day).toISOString().split('T')[0];
    return appointments.filter(a => a.date === d);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Calendar Grid - Right Side (First in RTL) */}
        <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 border border-slate-100">
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xl font-black text-slate-800 px-2">
                {viewMonth.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })}
              </span>
              <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 border border-slate-100">
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
            <button 
              onClick={() => { setSelectedDate(new Date()); setViewMonth(new Date()); }}
              className="text-teal-600 font-bold hover:bg-teal-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              العودة لليوم
            </button>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 bg-teal-50/10">
            {['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map((day, idx) => (
              <div key={day} className={`text-center py-4 text-sm font-bold ${idx === 6 ? 'text-red-500' : 'text-teal-600'}`}>
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 flex-1 auto-rows-fr min-h-[500px]">
            {calendarDays.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="border-r border-b border-slate-50 bg-slate-50/10"></div>;
              const dateObj = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
              const isSelected = dateObj.toDateString() === selectedDate.toDateString();
              const isFriday = idx % 7 === 6;
              const dayAppts = getDayAppointments(day);

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(dateObj)}
                  className={`relative p-3 border-r border-b border-slate-50 flex flex-col items-end transition-all text-right group ${isSelected ? 'bg-blue-50/30' : 'hover:bg-slate-50/50'} ${isFriday ? 'bg-red-50/10' : ''}`}
                >
                  <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-black mb-2 transition-all ${isSelected ? 'bg-teal-500 text-white shadow-lg' : isFriday ? 'text-red-500' : 'text-slate-800'}`}>
                    {day}
                  </div>
                  <div className="w-full space-y-1">
                    {dayAppts.slice(0, 2).map((appt, i) => (
                      <div key={appt.id} className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md truncate text-white ${i === 0 ? 'bg-emerald-500' : 'bg-purple-500'}`}>
                        {appt.patientName.split(' ')[0]}...
                      </div>
                    ))}
                    {dayAppts.length > 2 && <div className="text-[8px] text-slate-400 font-bold pr-1">+{dayAppts.length - 2} المزيد</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Side Panel - Left Side (Second in RTL) - Smaller width */}
        <div className="w-full lg:w-72 bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden flex flex-col h-[700px]">
          <div className="bg-teal-600 p-6 text-white relative">
            <h3 className="text-xl font-black mb-1">
              {selectedDate.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long' })}
            </h3>
            <p className="text-[10px] text-teal-50 font-medium opacity-80">
              {selectedDate.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
            {timeSlots.map(slot => {
              const existing = appointments.find(a => 
                a.date === selectedDate.toISOString().split('T')[0] && a.time === slot
              );
              
              return (
                <div key={slot} className={`group flex flex-col gap-1 p-3 rounded-2xl transition-all border ${existing ? 'bg-emerald-50/30 border-emerald-100' : 'bg-white border-transparent hover:border-teal-50'}`}>
                  {existing ? (
                    <div className="flex flex-col gap-2 w-full">
                      <div className="flex items-center justify-between">
                         <span className="text-xs font-black text-teal-700 font-mono">{slot}</span>
                         <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="text-right flex-1 min-w-0">
                          <p className="text-xs font-black text-slate-800 truncate">{existing.patientName}</p>
                          <p className="text-[9px] text-slate-500 font-bold truncate">{existing.treatment}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-slate-400 font-mono tracking-tighter">{slot}</span>
                        <p className="text-[9px] font-bold text-slate-300">متاح</p>
                      </div>
                      <button 
                        onClick={() => { setSelectedSlot(slot); setIsModalOpen(true); }}
                        className="bg-teal-600 text-white px-3 py-1 rounded-lg text-[10px] font-black hover:bg-teal-700 transition-all shadow-sm active:scale-95"
                      >
                        حجز
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="p-3 border-t border-slate-50 flex items-center justify-center text-slate-300">
            <ChevronDown className="w-4 h-4 animate-bounce" />
          </div>
        </div>

      </div>

      {/* Appointment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-teal-600 p-6 text-white flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Clock className="w-5 h-5" />
                حجز موعد {selectedSlot}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-8 space-y-5">
              <div className="space-y-2 text-right">
                <label className="text-sm font-bold text-slate-700">المريض</label>
                <select 
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-teal-100 outline-none transition-all text-right"
                  value={newAppointment.patientId}
                  onChange={(e) => setNewAppointment({...newAppointment, patientId: e.target.value})}
                >
                  <option value="">-- اختر مريض --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 text-right">
                <label className="text-sm font-bold text-slate-700">الإجراء الطبي</label>
                <input 
                  type="text" 
                  required
                  placeholder="حشو، تنظيف، الخ..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 outline-none text-right"
                  value={newAppointment.treatment}
                  onChange={(e) => setNewAppointment({...newAppointment, treatment: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 text-right">
                  <label className="text-sm font-bold text-slate-700">التكلفة (د.ع)</label>
                  <input 
                    type="number" 
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 outline-none text-right"
                    value={newAppointment.cost}
                    onChange={(e) => setNewAppointment({...newAppointment, cost: e.target.value})}
                  />
                </div>
                <div className="space-y-2 text-right">
                  <label className="text-sm font-bold text-slate-700">المدفوع (د.ع)</label>
                  <input 
                    type="number" 
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 outline-none text-right"
                    value={newAppointment.paidAmount}
                    onChange={(e) => setNewAppointment({...newAppointment, paidAmount: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4">
                <button type="submit" className="w-full bg-teal-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-teal-700 active:scale-95 transition-all">
                  تأكيد الحجز
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
