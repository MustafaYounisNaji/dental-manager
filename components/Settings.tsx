
import React, { useRef, useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Clock, 
  Calendar, 
  Database, 
  Download, 
  Upload, 
  Building2, 
  User,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Key,
  ExternalLink,
  ShieldCheck,
  Save,
  Loader2
} from 'lucide-react';
import { Patient, Appointment } from '../types';

interface SettingsProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  timeFormat24: boolean;
  setTimeFormat24: (val: boolean) => void;
  clinicName: string;
  setClinicName: (val: string) => void;
  doctorName: string;
  setDoctorName: (val: string) => void;
  patients: Patient[];
  setPatients: (val: Patient[]) => void;
  appointments: Appointment[];
  setAppointments: (val: Appointment[]) => void;
  workStartHour: number;
  setWorkStartHour: (val: number) => void;
  workEndHour: number;
  setWorkEndHour: (val: number) => void;
  onSaveSettings: () => Promise<void>;
}

// Fixed declaration to merge correctly with existing global types
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}

const SettingsView: React.FC<SettingsProps> = ({ 
  isDarkMode, setIsDarkMode, 
  timeFormat24, setTimeFormat24,
  clinicName, setClinicName,
  doctorName, setDoctorName,
  patients, setPatients,
  appointments, setAppointments,
  workStartHour, setWorkStartHour,
  workEndHour, setWorkEndHour,
  onSaveSettings
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hasKey, setHasKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await onSaveSettings();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to save settings:", error);
      alert("حدث خطأ أثناء حفظ الإعدادات.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    const data = { patients, appointments, clinicName, doctorName, workStartHour, workEndHour };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dentamanage_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);
          if (data.patients) setPatients(data.patients);
          if (data.appointments) setAppointments(data.appointments);
          if (data.clinicName) setClinicName(data.clinicName);
          if (data.doctorName) setDoctorName(data.doctorName);
          if (data.workStartHour !== undefined) setWorkStartHour(data.workStartHour);
          if (data.workEndHour !== undefined) setWorkEndHour(data.workEndHour);
          alert('تم استيراد البيانات بنجاح!');
        } catch (err) {
          alert('خطأ في تنسيق الملف المستورد.');
        }
      };
      reader.readAsText(file);
    }
  };

  const hoursOptions = Array.from({ length: 24 }, (_, i) => ({
    value: i,
    label: i === 0 ? '12:00 ص' : i < 12 ? `${i}:00 ص` : i === 12 ? '12:00 م' : `${i - 12}:00 م`
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 relative">
      <div className="flex items-center justify-between">
        <h1 className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-right`}>الإعدادات</h1>
        {showSuccess && (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl border border-emerald-100 animate-in slide-in-from-top duration-300">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-xs font-bold">تم حفظ التغييرات بنجاح</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* API Key Management Section */}
        <section className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} space-y-6 md:col-span-2`}>
          <div className="flex items-center justify-end gap-3 mb-2">
            <div className="text-right">
              <h2 className={`text-xl font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>مفتاح API الخاص بك</h2>
              <p className="text-xs text-slate-400">لتمكين ميزات الذكاء الاصطناعي المتقدمة</p>
            </div>
            <Key className="w-6 h-6 text-teal-500" />
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-teal-50/30 dark:bg-teal-900/10 border border-teal-100 dark:border-teal-900/30">
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <button 
                onClick={handleSelectKey}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-all shadow-md active:scale-95"
              >
                <ShieldCheck className="w-5 h-5" />
                {hasKey ? 'تغيير مفتاح API المختار' : 'اختيار مفتاح API'}
              </button>
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 text-[10px] text-teal-600 hover:underline font-bold"
              >
                <ExternalLink className="w-3 h-3" />
                وثائق الفوترة والحصول على مفتاح
              </a>
            </div>
            
            <div className="text-right space-y-2">
              <div className="flex items-center justify-end gap-2">
                <span className={`text-sm font-bold ${hasKey ? 'text-emerald-500' : 'text-orange-500'}`}>
                  {hasKey ? 'تم تحديد مفتاح API بنجاح' : 'لم يتم تحديد مفتاح خاص بعد'}
                </span>
                <div className={`w-2 h-2 rounded-full ${hasKey ? 'bg-emerald-500' : 'bg-orange-500'} animate-pulse`} />
              </div>
              <p className="text-xs text-slate-500 max-w-sm">
                استخدام مفتاح API مدفوع الخاص بك يضمن لك استمرارية الخدمة وسرعة استجابة أعلى من النماذج المجانية.
              </p>
            </div>
          </div>
        </section>

        {/* Appearance Section */}
        <section className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} space-y-6`}>
          <div className="flex items-center justify-end gap-3 mb-2">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>المظهر والسمات</h2>
            <Sun className="w-6 h-6 text-teal-500" />
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-700">
             <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors focus:outline-none ${isDarkMode ? 'bg-teal-600' : 'bg-slate-200'}`}
             >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDarkMode ? '-translate-x-1' : '-translate-x-7'}`} />
             </button>
             <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>الوضع الليلي</span>
          </div>
        </section>

        {/* Work Hours Section */}
        <section className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} space-y-6`}>
          <div className="flex items-center justify-end gap-3 mb-2">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>ساعات العمل</h2>
            <Briefcase className="w-6 h-6 text-teal-600" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 text-right">
              <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>نهاية الدوام</label>
              <select 
                value={workEndHour}
                onChange={(e) => setWorkEndHour(parseInt(e.target.value))}
                className={`w-full p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} outline-none text-right transition-all font-bold`}
              >
                {hoursOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div className="space-y-2 text-right">
              <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>بداية الدوام</label>
              <select 
                value={workStartHour}
                onChange={(e) => setWorkStartHour(parseInt(e.target.value))}
                className={`w-full p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} outline-none text-right transition-all font-bold`}
              >
                {hoursOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* Clinic Info Section */}
        <section className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} space-y-6`}>
          <div className="flex items-center justify-end gap-3 mb-2">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>إعدادات العيادة</h2>
            <Building2 className="w-6 h-6 text-amber-500" />
          </div>
          
          <div className="space-y-5">
            <div className="space-y-2">
              <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} block text-right`}>اسم العيادة</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  className={`w-full p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} pr-12 focus:ring-2 focus:ring-teal-100 outline-none text-right transition-all font-bold`}
                />
                <Building2 className="absolute top-1/2 right-4 -translate-y-1/2 w-5 h-5 text-slate-300" />
              </div>
            </div>

            <div className="space-y-2">
              <label className={`text-sm font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} block text-right`}>اسم الطبيب المسؤول</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className={`w-full p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'} pr-12 focus:ring-2 focus:ring-teal-100 outline-none text-right transition-all font-bold`}
                />
                <User className="absolute top-1/2 right-4 -translate-y-1/2 w-5 h-5 text-slate-300" />
              </div>
            </div>
          </div>
        </section>

        {/* Data Management Section */}
        <section className={`p-8 rounded-3xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100 shadow-sm'} space-y-6`}>
          <div className="flex items-center justify-end gap-3 mb-2">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>إدارة البيانات</h2>
            <Database className="w-6 h-6 text-purple-500" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={handleExport}
              className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-700 rounded-2xl hover:bg-slate-100 transition-all gap-2 group"
            >
              <Download className="w-6 h-6 text-teal-500 group-hover:scale-110 transition-transform" />
              <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>تصدير البيانات</span>
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-700 rounded-2xl hover:bg-slate-100 transition-all gap-2 group"
            >
              <Upload className="w-6 h-6 text-blue-500 group-hover:scale-110 transition-transform" />
              <span className={`text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>استيراد البيانات</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json" 
              onChange={handleImport}
            />
          </div>
        </section>
      </div>

      <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-teal-900/10 border-teal-900/30' : 'bg-teal-50 border-teal-100'} flex items-start gap-4 text-right mb-20`}>
        <div className="flex-1 space-y-1">
          <p className={`text-sm font-black ${isDarkMode ? 'text-teal-400' : 'text-teal-700'}`}>نصيحة تقنية</p>
          <p className={`text-xs ${isDarkMode ? 'text-teal-500/80' : 'text-teal-600'} leading-relaxed`}>
            تأكد من تصدير نسخة احتياطية من بياناتك بشكل دوري (أسبوعياً على الأقل) لضمان عدم ضياع سجلات المرضى في حال تغيير الجهاز.
          </p>
        </div>
        <AlertCircle className={`w-6 h-6 ${isDarkMode ? 'text-teal-500' : 'text-teal-600'} flex-shrink-0`} />
      </div>

      {/* Save Button Bar */}
      <div className={`fixed bottom-0 left-0 right-0 p-4 lg:p-6 ${isDarkMode ? 'bg-slate-900/80' : 'bg-[#fcfdfe]/80'} backdrop-blur-md border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-100'} z-50 flex justify-center`}>
        <button 
          onClick={handleSaveAll}
          disabled={isSaving}
          className="w-full max-w-lg bg-teal-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-teal-100 dark:shadow-teal-900/20 hover:bg-teal-700 active:scale-95 transition-all flex items-center justify-center gap-3 text-lg"
        >
          {isSaving ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>
              <Save className="w-6 h-6" />
              <span>حفظ كافة التغييرات</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SettingsView;
