
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import PatientList from './components/PatientList';
import Appointments from './components/Appointments';
import AppointmentList from './components/AppointmentList';
import AIAssistant from './components/AIAssistant';
import SettingsView from './components/Settings';
import FinancesView from './components/Finances';
import LabView from './components/Lab';
import ThemeToggle from './components/ThemeToggle';
import { View, ClinicStats, Patient, Appointment, Transaction, LabOrder } from './types';
import { 
  Calendar as CalendarIcon, 
  Clock,
  Building2,
  Settings as SettingsIcon,
  Menu,
  X
} from 'lucide-react';

const initialMockPatients: Patient[] = [
  { 
    id: '1', 
    name: 'أحمد محمود العتيبي', 
    phone: '07701234567', 
    age: 34, 
    gender: 'ذكر', 
    medicalHistory: ['سكري'], 
    chronicConditions: ['السكري - النوع الثاني'],
    allergies: ['البنسلين'],
    pastTreatments: [
      { id: 't1', date: '2023-11-20', procedure: 'خلع ضرس عقل', notes: 'تم الخلع بنجاح، وصف مضاد حيوي مناسب للسكر', doctor: 'د. فيصل' },
      { id: 't2', date: '2023-05-12', procedure: 'حشو تجميلي', notes: 'حشو السن الأمامي العلوي رقم 11', doctor: 'د. ليلى' }
    ],
    lastVisit: '2023-11-20',
    lastVisitStatus: 'تم'
  },
  { 
    id: '2', 
    name: 'سارة خالد الحربي', 
    phone: '07809876543', 
    age: 28, 
    gender: 'أنثى', 
    medicalHistory: [], 
    chronicConditions: [],
    allergies: ['حساسية من مادة اللاتكس'],
    pastTreatments: [
      { id: 't3', date: '2023-12-05', procedure: 'تنظيف وتلميع', notes: 'إزالة رواسب جيرية كثيفة', doctor: 'د. ليلى' }
    ],
    lastVisit: '2023-12-05',
    lastVisitStatus: 'مؤكد'
  },
];

const today = new Date().toISOString().split('T')[0];

const initialMockAppointments: Appointment[] = [
  { id: '101', patientId: '1', patientName: 'أحمد محمود العتيبي', date: today, time: '03:30 PM', treatment: 'حشو جذور', doctorName: 'د. فيصل', status: 'تم', cost: 150000, paidAmount: 120000 },
  { id: '102', patientId: '2', patientName: 'سارة خالد الحربي', date: today, time: '04:45 PM', treatment: 'تنظيف وتلميع', doctorName: 'د. ليلى', status: 'انتظار', cost: 30000, paidAmount: 30000 },
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [appointments, setAppointments] = useState<Appointment[]>(initialMockAppointments);
  const [patients, setPatients] = useState<Patient[]>(initialMockPatients);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [timeFormat24, setTimeFormat24] = useState(false);
  const [clinicName, setClinicName] = useState('عيادة الرافدين لطب الأسنان');
  const [doctorName, setDoctorName] = useState('د. علي الكرخي');
  const [workStartHour, setWorkStartHour] = useState(15);
  const [workEndHour, setWorkEndHour] = useState(21);
  const [time, setTime] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [autoOpenAddPatient, setAutoOpenAddPatient] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { 
        hour12: !timeFormat24, 
        hour: '2-digit', 
        minute: '2-digit' 
      }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [timeFormat24]);

  const addPatient = useCallback((newPatient: Patient) => {
    setPatients(prev => [...prev, newPatient]);
  }, []);

  const deletePatient = useCallback((id: string) => {
    setPatients(prev => prev.filter(p => String(p.id) !== String(id)));
    setAppointments(prev => prev.filter(a => String(a.patientId) !== String(id)));
    setTransactions(prev => prev.filter(t => String(t.patientId) !== String(id)));
    setLabOrders(prev => prev.filter(l => String(l.patientId) !== String(id)));
  }, []);

  const addAppointment = useCallback((newApp: Appointment) => {
    setAppointments(prev => [...prev, newApp]);
    if (newApp.paidAmount && newApp.paidAmount > 0) {
      const tx: Transaction = {
        id: `tx-${Date.now()}`,
        patientId: newApp.patientId,
        patientName: newApp.patientName,
        amount: newApp.paidAmount,
        date: newApp.date,
        type: 'دفع',
        method: 'نقدي',
        note: `دفعة عن: ${newApp.treatment}`
      };
      setTransactions(prev => [tx, ...prev]);
    }
  }, []);

  const updatePatient = useCallback((updatedPatient: Patient) => {
    setPatients(prev => prev.map(p => String(p.id) === String(updatedPatient.id) ? updatedPatient : p));
  }, []);

  const getStats = (): ClinicStats => ({
    totalPatients: patients.length,
    appointmentsToday: appointments.filter(a => a.date === today).length,
    monthlyRevenue: transactions.filter(t => t.type === 'دفع').reduce((sum, tx) => sum + tx.amount, 0),
    pendingReviews: 5
  });

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            stats={getStats()} 
            recentAppointments={appointments.filter(a => a.date === today)} 
            isDarkMode={isDarkMode} 
            onQuickAction={(action) => {
              if (action === 'new-patient') {
                setAutoOpenAddPatient(true);
                setCurrentView('patients');
              }
              if (action === 'new-appointment') setCurrentView('weekly-schedule');
              // Fix: Corrected syntax for comparing 'action' with 'search'
              if (action === 'search') setCurrentView('patients');
            }}
          />
        );
      case 'patients':
        return (
          <PatientList 
            patients={patients} 
            appointments={appointments}
            onDeletePatient={deletePatient}
            onUpdatePatient={updatePatient}
            onAddPatient={addPatient}
            onAddAppointment={addAppointment}
            isDarkMode={isDarkMode}
            initialOpenAddModal={autoOpenAddPatient}
            onModalOpened={() => setAutoOpenAddPatient(false)}
          />
        );
      case 'weekly-schedule':
        return (
          <Appointments 
            patients={patients} 
            appointments={appointments} 
            onAddAppointment={addAppointment}
            workStartHour={workStartHour}
            workEndHour={workEndHour}
          />
        );
      case 'appointments':
        return <AppointmentList appointments={appointments} onDelete={(id) => setAppointments(prev => prev.filter(a => String(a.id) !== String(id)))} />;
      case 'finances':
        return <FinancesView isDarkMode={isDarkMode} appointments={appointments} transactions={transactions} patients={patients} onAddTransaction={(tx) => setTransactions(prev => [tx, ...prev])} />;
      case 'lab':
        return <LabView isDarkMode={isDarkMode} orders={labOrders} patients={patients} onAddOrder={(o) => setLabOrders(prev => [o, ...prev])} />;
      case 'settings':
        return (
          <SettingsView 
            isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode}
            timeFormat24={timeFormat24} setTimeFormat24={setTimeFormat24}
            clinicName={clinicName} setClinicName={setClinicName}
            doctorName={doctorName} setDoctorName={setDoctorName}
            patients={patients} setPatients={setPatients}
            appointments={appointments} setAppointments={setAppointments}
            workStartHour={workStartHour} setWorkStartHour={setWorkStartHour}
            workEndHour={workEndHour} setWorkEndHour={setWorkEndHour}
          />
        );
      case 'ai-assistant':
        return <AIAssistant />;
      default:
        return <Dashboard stats={getStats()} recentAppointments={[]} isDarkMode={isDarkMode} />;
    }
  };

  return (
    <div className={`flex min-h-screen ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-[#fcfdfe] text-slate-900'} font-['Tajawal'] relative`} dir="rtl">
      {/* Sidebar - Desktop and Mobile Drawer */}
      <Sidebar 
        currentView={currentView} 
        setView={(v) => { setCurrentView(v); setIsSidebarOpen(false); }} 
        doctorName={doctorName} 
        isDarkMode={isDarkMode} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 overflow-y-auto w-full">
        <header className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} border-b px-4 lg:px-8 py-3 flex items-center justify-between sticky top-0 z-30`}>
          <div className="flex items-center gap-3 lg:gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
               <span className="text-lg lg:text-xl font-black">{time}</span>
               <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-teal-600" />
            </div>
          </div>
          <div className="flex items-center gap-3 lg:gap-6">
            <ThemeToggle isDarkMode={isDarkMode} onToggle={() => setIsDarkMode(!isDarkMode)} />
            <div onClick={() => setCurrentView('settings')} className="cursor-pointer text-slate-400 hover:text-teal-500 transition-colors pr-3 lg:pr-6 border-r border-slate-200">
               <SettingsIcon className="w-5 h-5" />
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-10 max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
