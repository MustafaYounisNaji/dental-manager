
import React from 'react';
import { 
  Users, 
  Calendar, 
  Search, 
  CheckCircle2,
  UserPlus,
  CalendarPlus,
  TrendingUp
} from 'lucide-react';
import { ClinicStats, Appointment } from '../types';

interface DashboardProps {
  stats: ClinicStats;
  recentAppointments: Appointment[];
  isDarkMode: boolean;
  onQuickAction?: (action: 'search' | 'new-appointment' | 'new-patient') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, recentAppointments, isDarkMode, onQuickAction }) => {
  const formatCurrency = (val: number) => {
    return val.toLocaleString('en-US') + ' د.ع';
  };

  return (
    <div className="space-y-6 lg:space-y-10 animate-in fade-in duration-500">
      <h1 className={`text-2xl lg:text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-right`}>لوحة المعلومات</h1>

      {/* Quick Access Section */}
      <section className="space-y-4">
        <h2 className={`text-lg lg:text-xl font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'} text-right pr-2`}>الوصول السريع</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          <QuickAccessCard icon={Search} label="بحث" isDarkMode={isDarkMode} onClick={() => onQuickAction?.('search')} />
          <QuickAccessCard icon={CalendarPlus} label="موعد جديد" isDarkMode={isDarkMode} onClick={() => onQuickAction?.('new-appointment')} />
          <QuickAccessCard icon={UserPlus} label="مريض جديد" isDarkMode={isDarkMode} onClick={() => onQuickAction?.('new-patient')} />
        </div>
      </section>

      {/* Stats Section */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <HorizontalStatCard 
            label="إجمالي المرضى" 
            value={stats.totalPatients.toString()} 
            sublabel="مريض مسجل" 
            icon={Users} 
            iconColor="text-blue-500"
            iconBg="bg-blue-50 dark:bg-blue-500/10"
            isDarkMode={isDarkMode}
          />
          <HorizontalStatCard 
            label="مواعيد اليوم" 
            value={stats.appointmentsToday.toString()} 
            sublabel="موعد" 
            icon={Calendar} 
            iconColor="text-teal-500"
            iconBg="bg-teal-50 dark:bg-teal-500/10"
            isDarkMode={isDarkMode}
          />
          <HorizontalStatCard 
            label="دخل الشهر" 
            value={formatCurrency(stats.monthlyRevenue)} 
            sublabel="" 
            icon={TrendingUp} 
            iconColor="text-emerald-500"
            iconBg="bg-emerald-50 dark:bg-emerald-500/10"
            isDarkMode={isDarkMode}
          />
          <HorizontalStatCard 
            label="المراجعات المعلقة" 
            value={stats.pendingReviews.toString()} 
            sublabel="مراجعة" 
            icon={CheckCircle2} 
            iconColor="text-orange-500"
            iconBg="bg-orange-50 dark:bg-orange-500/10"
            isDarkMode={isDarkMode}
          />
        </div>
      </section>

      {/* Today's Appointments Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <button className="text-teal-600 font-bold text-sm hover:underline" onClick={() => onQuickAction?.('new-appointment')}>عرض الكل</button>
          <h2 className={`text-lg lg:text-xl font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>مواعيد اليوم</h2>
        </div>
        <div className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl lg:rounded-3xl border shadow-sm p-6 lg:p-8 flex flex-col items-center justify-center text-center min-h-[200px]`}>
           {recentAppointments.length === 0 ? (
             <p className="text-slate-400 font-bold text-lg">لا توجد مواعيد لليوم</p>
           ) : (
             <div className="w-full space-y-4 text-right">
               {recentAppointments.map(app => (
                 <div key={app.id} className={`flex items-center justify-between p-4 ${isDarkMode ? 'bg-slate-900/40 border-slate-700' : 'bg-slate-50 border-slate-100'} rounded-2xl border flex-wrap gap-2`}>
                    <div className="flex gap-4 items-center">
                       <span className={`px-3 py-1 rounded-full text-[10px] font-black ${app.status === 'تم' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                         {app.status}
                       </span>
                       <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{app.time}</span>
                    </div>
                    <div className="text-right">
                      <p className={`font-black ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>{app.patientName}</p>
                      <p className="text-[10px] text-slate-400">{app.treatment}</p>
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      </section>
    </div>
  );
};

const QuickAccessCard: React.FC<{ icon: any, label: string, isDarkMode: boolean, onClick: () => void }> = ({ icon: Icon, label, isDarkMode, onClick }) => (
  <button onClick={onClick} className={`${isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-750' : 'bg-white border-slate-100 hover:shadow-md'} p-6 lg:p-10 rounded-2xl lg:rounded-3xl border shadow-sm transition-all group flex flex-col items-center justify-center gap-4 w-full`}>
    <div className={`w-10 h-10 lg:w-12 lg:h-12 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'} rounded-xl lg:rounded-2xl flex items-center justify-center group-hover:bg-teal-50 dark:group-hover:bg-teal-500/10 transition-colors`}>
      <Icon className="w-5 h-5 lg:w-6 lg:h-6 text-teal-600" />
    </div>
    <span className={`text-base lg:text-lg font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>{label}</span>
  </button>
);

const HorizontalStatCard: React.FC<{ label: string, value: string, sublabel: string, icon: any, iconColor: string, iconBg: string, isDarkMode: boolean }> = ({ label, value, sublabel, icon: Icon, iconColor, iconBg, isDarkMode }) => (
  <div className={`${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 lg:p-8 rounded-2xl lg:rounded-3xl border shadow-sm flex items-center justify-between gap-4 w-full`}>
    <div className={`p-3 lg:p-4 rounded-xl lg:rounded-2xl ${iconBg} ${iconColor}`}>
      <Icon className="w-6 h-6 lg:w-8 lg:h-8" />
    </div>
    <div className="text-right space-y-1 min-w-0">
      <p className="text-slate-400 text-xs font-bold truncate">{label}</p>
      <div className="flex flex-col items-end">
        <span className={`text-lg lg:text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} leading-none truncate w-full`}>{value}</span>
        {sublabel && <span className="text-[10px] text-slate-400 font-bold mt-1">{sublabel}</span>}
      </div>
    </div>
  </div>
);

export default Dashboard;
