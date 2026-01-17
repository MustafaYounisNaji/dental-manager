
import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Sparkles, 
  LogOut, 
  CalendarRange, 
  Wallet, 
  FlaskConical, 
  Settings,
  ChevronRight,
  X
} from 'lucide-react';
import { View } from '../types';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  doctorName: string;
  isDarkMode: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, doctorName, isDarkMode }) => {
  const menuItems = [
    { id: 'dashboard' as View, label: 'لوحة المعلومات', icon: LayoutDashboard },
    { id: 'patients' as View, label: 'المرضى', icon: Users },
    { id: 'appointments' as View, label: 'المواعيد', icon: Calendar },
    { id: 'weekly-schedule' as View, label: 'جدول الأسبوع', icon: CalendarRange },
    { id: 'finances' as View, label: 'الحسابات المالية', icon: Wallet },
    { id: 'lab' as View, label: 'المختبر', icon: FlaskConical },
    { id: 'settings' as View, label: 'الإعدادات', icon: Settings },
  ];

  return (
    <aside className={`w-64 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} border-l h-screen sticky top-0 flex flex-col shadow-sm z-20 transition-colors duration-300`}>
      <div className={`p-6 flex items-center justify-between border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-50'}`}>
        <button className="text-slate-400 hover:text-slate-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
        <button className="text-slate-400 hover:text-slate-600 transition-colors">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center justify-end gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? `${isDarkMode ? 'bg-teal-900/30' : 'bg-teal-50/50'} text-teal-600 font-bold` 
                  : `${isDarkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-500 hover:bg-slate-50'} hover:text-slate-700`
              }`}
            >
              <span className="text-[15px]">{item.label}</span>
              <Icon className={`w-5 h-5 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
            </button>
          );
        })}
      </nav>

      <div className={`p-6 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-50'} space-y-4`}>
        <div className="flex flex-col items-center gap-1">
           <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{doctorName}</p>
           <p className="text-xs text-teal-600 font-medium">طبيب</p>
        </div>
        <button className="w-full flex items-center justify-center gap-2 py-2 text-slate-400 hover:text-red-500 text-sm transition-all">
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
