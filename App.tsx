
import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './services/firebase';
import { dbService, subscribeToCollection } from './services/dbService';
import Auth from './components/Auth';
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
  Clock,
  Settings as SettingsIcon,
  Menu,
  Loader2
} from 'lucide-react';

const today = new Date().toISOString().split('T')[0];

const App: React.FC = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  
  // Persisted state from Firestore
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  
  // App Config
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [timeFormat24, setTimeFormat24] = useState(false);
  const [clinicName, setClinicName] = useState('عيادة الرافدين لطب الأسنان');
  const [doctorName, setDoctorName] = useState('د. علي الكرخي');
  const [workStartHour, setWorkStartHour] = useState(15);
  const [workEndHour, setWorkEndHour] = useState(21);
  const [time, setTime] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [autoOpenAddPatient, setAutoOpenAddPatient] = useState(false);

  // Authentication & Data Syncing
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && firebaseUser.emailVerified) {
        setUser(firebaseUser);
        // Load settings from Firestore
        const savedSettings = await dbService.getSettings(firebaseUser.uid);
        if (savedSettings) {
          if (savedSettings.clinicName) setClinicName(savedSettings.clinicName);
          if (savedSettings.doctorName) setDoctorName(savedSettings.doctorName);
          if (savedSettings.workStartHour !== undefined) setWorkStartHour(savedSettings.workStartHour);
          if (savedSettings.workEndHour !== undefined) setWorkEndHour(savedSettings.workEndHour);
          if (savedSettings.isDarkMode !== undefined) setIsDarkMode(savedSettings.isDarkMode);
          if (savedSettings.timeFormat24 !== undefined) setTimeFormat24(savedSettings.timeFormat24);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    // Real-time synchronization for all collections
    const unsubPatients = subscribeToCollection<Patient>(user.uid, "patients", setPatients);
    const unsubAppts = subscribeToCollection<Appointment>(user.uid, "appointments", setAppointments);
    const unsubTxs = subscribeToCollection<Transaction>(user.uid, "transactions", setTransactions);
    const unsubLabs = subscribeToCollection<LabOrder>(user.uid, "labOrders", setLabOrders);

    return () => {
      unsubPatients();
      unsubAppts();
      unsubTxs();
      unsubLabs();
    };
  }, [user]);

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

  // DB Actions
  const handleSaveSettings = async () => {
    if (!user) return;
    await dbService.saveSettings(user.uid, {
      clinicName,
      doctorName,
      workStartHour,
      workEndHour,
      isDarkMode,
      timeFormat24
    });
  };

  const addPatient = useCallback(async (newPatient: Patient) => {
    if (!user) return;
    await dbService.addPatient(user.uid, newPatient);
  }, [user]);

  const deletePatient = useCallback(async (id: string) => {
    if (!user) return;
    await dbService.deletePatient(user.uid, id);
    // Cleanup linked data
    const linkedAppts = appointments.filter(a => a.patientId === id);
    for (const app of linkedAppts) {
      await dbService.deleteAppointment(user.uid, app.id);
    }
  }, [user, appointments]);

  const addAppointment = useCallback(async (newApp: Appointment) => {
    if (!user) return;
    await dbService.addAppointment(user.uid, newApp);
    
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
      await dbService.addTransaction(user.uid, tx);
    }
  }, [user]);

  const updatePatient = useCallback(async (updatedPatient: Patient) => {
    if (!user) return;
    await dbService.updatePatient(user.uid, updatedPatient);
  }, [user]);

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
            doctorName={doctorName}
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
            doctorName={doctorName}
          />
        );
      case 'appointments':
        return (
          <AppointmentList 
            appointments={appointments} 
            patients={patients}
            onAdd={addAppointment}
            onDelete={(id) => user && dbService.deleteAppointment(user.uid, id)} 
            isDarkMode={isDarkMode}
            doctorName={doctorName}
          />
        );
      case 'finances':
        return <FinancesView isDarkMode={isDarkMode} appointments={appointments} transactions={transactions} patients={patients} onAddTransaction={(tx) => user && dbService.addTransaction(user.uid, tx)} />;
      case 'lab':
        return <LabView isDarkMode={isDarkMode} orders={labOrders} patients={patients} onAddOrder={(o) => user && dbService.addLabOrder(user.uid, o)} />;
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
            onSaveSettings={handleSaveSettings}
          />
        );
      case 'ai-assistant':
        return <AIAssistant />;
      default:
        return <Dashboard stats={getStats()} recentAppointments={[]} isDarkMode={isDarkMode} />;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfdfe] text-teal-600">
        <Loader2 className="w-12 h-12 animate-spin mb-4" />
        <p className="font-bold text-lg">جاري التحميل...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className={`flex min-h-screen ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-[#fcfdfe] text-slate-900'} font-['Tajawal'] relative`} dir="rtl">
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
