
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './services/firebase';
import { dbService, subscribeToCollection } from './services/dbService';
import { notificationService } from './services/notificationService';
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
  Loader2,
  WifiOff,
  Bell
} from 'lucide-react';

const getLocalDateString = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const today = getLocalDateString();

const App: React.FC = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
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
  const [preselectedPatientForAppt, setPreselectedPatientForAppt] = useState<string | undefined>(undefined);
  const [preselectedPatientProfile, setPreselectedPatientProfile] = useState<string | undefined>(undefined);

  // مرجع لتتبع المواعيد القديمة ومقارنتها بالجديدة لمنع تكرار الإشعارات عند التحميل الأول
  const initialLoadRef = useRef(true);
  const prevAppointmentsCountRef = useRef(0);
  // مرجع لتتبع المواعيد التي تم إرسال تذكير لها
  const notifiedRemindersRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('bg-slate-950');
      document.body.classList.remove('bg-slate-50');
    } else {
      document.body.classList.add('bg-slate-50');
      document.body.classList.remove('bg-slate-950');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && firebaseUser.emailVerified) {
        setUser(firebaseUser);
        
        // طلب إذن الإشعارات فور دخول المستخدم
        notificationService.requestPermission();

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

  // مراقب الإشعارات: يرسل إشعاراً عند إضافة موعد جديد
  useEffect(() => {
    if (appointments.length > prevAppointmentsCountRef.current) {
      if (!initialLoadRef.current) {
        // نأخذ آخر موعد تم إضافته
        const newAppt = appointments[appointments.length - 1];
        notificationService.send(
          '📅 موعد جديد تم حجزه',
          `المريض: ${newAppt.patientName}\nالتوقيت: ${newAppt.time}\nالإجراء: ${newAppt.treatment}`
        );
      }
    }
    prevAppointmentsCountRef.current = appointments.length;
    
    // بعد أول تحميل للبيانات، نغير الحالة للسماح بالإشعارات اللاحقة
    if (appointments.length > 0 && initialLoadRef.current) {
      initialLoadRef.current = false;
    }
  }, [appointments]);

  // مراقب التذكيرات: يرسل إشعاراً قبل 15 دقيقة من الموعد
  useEffect(() => {
    if (!user || appointments.length === 0) return;

    const checkReminders = () => {
      const now = new Date();
      const todayStr = getLocalDateString(now);
      
      appointments.forEach(appt => {
        // التحقق من أن الموعد اليوم ولم يتم التذكير به بعد وهو مؤكد أو في الانتظار
        const reminderKey = `${appt.id}-${appt.time}`;
        if (appt.date !== todayStr || notifiedRemindersRef.current.has(reminderKey)) return;
        if (appt.status === 'تم' || appt.status === 'ملغي') return;

        const [hours, minutes] = appt.time.split(':').map(Number);
        const apptDate = new Date(now);
        apptDate.setHours(hours, minutes, 0, 0);

        const diffInMs = apptDate.getTime() - now.getTime();
        const diffInMins = Math.floor(diffInMs / (1000 * 60));

        // إرسال التذكير إذا كان الموعد بعد 15 دقيقة أو أقل (وليس في الماضي)
        if (diffInMins > 0 && diffInMins <= 15) {
          notificationService.send(
            '⏰ تذكير بموعد قريب',
            `المريض: ${appt.patientName}\nالموعد في تمام الساعة: ${appt.time}`
          );
          notifiedRemindersRef.current.add(reminderKey);
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60000); // كل دقيقة
    return () => clearInterval(interval);
  }, [appointments, user]);

  useEffect(() => {
    if (!user) {
      notifiedRemindersRef.current.clear();
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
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

  const handleSaveSettings = async () => {
    if (!user) return;
    await dbService.saveSettings(user.uid, {
      clinicName, doctorName, workStartHour, workEndHour, isDarkMode, timeFormat24
    });
  };

  const addPatient = useCallback(async (newPatient: Patient) => {
    if (!user) return;
    await dbService.addPatient(user.uid, newPatient);
  }, [user]);

  const addAppointment = useCallback(async (newApp: Appointment) => {
    if (!user) return;
    await dbService.addAppointment(user.uid, newApp);
    // إرسال إشعار تأكيدي فوري للشخص الذي أضاف الموعد
    notificationService.send('✅ نجاح الحجز', `تم تثبيت موعد لـ ${newApp.patientName}`);
  }, [user]);

  const addTransaction = useCallback(async (tx: Transaction) => {
    if (!user) return;
    await dbService.addTransaction(user.uid, tx);
  }, [user]);

  const updatePatient = useCallback(async (updatedPatient: Patient) => {
    if (!user) return;
    await dbService.updatePatient(user.uid, updatedPatient);
  }, [user]);

  const deletePatient = useCallback(async (id: string) => {
    if (!user) return;
    await dbService.deletePatient(user.uid, id);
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
              if (action === 'new-patient') { setAutoOpenAddPatient(true); setCurrentView('patients'); }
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
            onUpdatePatient={updatePatient}
            onDeletePatient={deletePatient}
            onAddPatient={addPatient}
            onAddTransaction={addTransaction}
            onScheduleAppointment={(p) => {
               setPreselectedPatientForAppt(p.id);
               setCurrentView('weekly-schedule');
            }}
            isDarkMode={isDarkMode}
            initialOpenAddModal={autoOpenAddPatient}
            onModalOpened={() => setAutoOpenAddPatient(false)}
            doctorName={doctorName}
            initialSelectedPatientId={preselectedPatientProfile}
            onClearPreselectedProfile={() => setPreselectedPatientProfile(undefined)}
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
            initialPatientId={preselectedPatientForAppt}
            isDarkMode={isDarkMode}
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
        return (
          <FinancesView 
            isDarkMode={isDarkMode} 
            appointments={appointments} 
            transactions={transactions} 
            patients={patients} 
            onAddTransaction={addTransaction}
            onOpenPatientProfile={(id) => {
              setPreselectedPatientProfile(id);
              setCurrentView('patients');
            }}
          />
        );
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-teal-600">
        <Loader2 className="w-12 h-12 animate-spin mb-4" />
        <p className="font-bold text-lg">جاري التحميل...</p>
      </div>
    );
  }

  if (!user) return <Auth isDarkMode={isDarkMode} />;

  return (
    <div className={`flex min-h-screen ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#fcfdfe] text-slate-900'} font-['Tajawal'] relative`} dir="rtl">
      <Sidebar 
        currentView={currentView} 
        setView={(v) => { 
          if (v !== 'weekly-schedule') setPreselectedPatientForAppt(undefined);
          if (v !== 'patients') setPreselectedPatientProfile(undefined);
          setCurrentView(v); 
          setIsSidebarOpen(false); 
        }} 
        doctorName={doctorName} 
        isDarkMode={isDarkMode} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <main className="flex-1 overflow-y-auto w-full">
        <header className={`${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-100 shadow-sm'} border-b px-4 lg:px-8 py-3 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md transition-colors`}>
          <div className="flex items-center gap-3 lg:gap-6">
            <button onClick={() => setIsSidebarOpen(true)} className={`lg:hidden p-2 ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'} rounded-lg transition-colors`}><Menu className="w-6 h-6" /></button>
            <div className="flex items-center gap-2">
              <span className={`text-lg lg:text-xl font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>{time}</span>
              <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-teal-600" />
            </div>
            {!isOnline && (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full border border-amber-100 dark:border-amber-900/50 animate-pulse">
                <WifiOff className="w-4 h-4" />
                <span className="text-[10px] font-bold">وضع غير متصل</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 lg:gap-6">
            <ThemeToggle isDarkMode={isDarkMode} onToggle={() => setIsDarkMode(!isDarkMode)} />
            <div className="flex items-center gap-2">
               <button 
                 onClick={() => notificationService.requestPermission()}
                 className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'} transition-all`}
                 title="تفعيل الإشعارات"
               >
                 <Bell className="w-5 h-5" />
               </button>
               <div onClick={() => setCurrentView('settings')} className={`cursor-pointer ${isDarkMode ? 'text-slate-500 hover:text-teal-400' : 'text-slate-400 hover:text-teal-500'} transition-colors pr-3 lg:pr-6 border-r ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}><SettingsIcon className="w-5 h-5" /></div>
            </div>
          </div>
        </header>
        <div className="p-4 lg:p-10 max-w-7xl mx-auto">{renderView()}</div>
      </main>
    </div>
  );
};

export default App;
