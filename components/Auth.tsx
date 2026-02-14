
import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { auth } from '../services/firebase';
import { BrainCircuit, Mail, Lock, Loader2, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react';

interface AuthProps {
  isDarkMode?: boolean;
}

const Auth: React.FC<AuthProps> = ({ isDarkMode }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await setPersistence(
        auth, 
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );

      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        if (!userCredential.user.emailVerified) {
          setVerificationEmail(userCredential.user.email || email);
          await signOut(auth);
          setNeedsVerification(true);
          return;
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(userCredential.user);
        setVerificationEmail(userCredential.user.email || email);
        await signOut(auth);
        setNeedsVerification(true);
      }
    } catch (err: any) {
      if (isLogin) {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else {
        if (err.code === 'auth/email-already-in-use') {
          setError('المستخدم موجود مسبقاً. يرجى تسجيل الدخول');
        } else {
          setError('حدث خطأ أثناء إنشاء الحساب. حاول مرة أخرى.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  if (needsVerification) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 font-['Tajawal'] ${isDarkMode ? 'bg-slate-950' : 'bg-[#fcfdfe]'}`} dir="rtl">
        <div className={`w-full max-w-md rounded-[2.5rem] shadow-2xl border overflow-hidden animate-in fade-in zoom-in-95 duration-500 ${isDarkMode ? 'bg-slate-900 border-slate-800 shadow-teal-900/20' : 'bg-white border-slate-50 shadow-teal-100/50'}`}>
          <div className="bg-teal-600 p-8 lg:p-10 text-center text-white">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-full mb-4 backdrop-blur-md">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-black mb-2">تأكيد البريد الإلكتروني</h1>
          </div>
          
          <div className="p-8 lg:p-10 text-center space-y-6">
            <div className="space-y-3">
              <p className={`leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                لقد أرسلنا إليك رسالة تأكيد إلكترونية إلى <span className="font-bold text-teal-600">{verificationEmail}</span>.
              </p>
              <p className={`text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                يرجى تأكيدها ثم تسجيل الدخول للوصول إلى لوحة التحكم.
              </p>
            </div>

            <button
              onClick={() => {
                setNeedsVerification(false);
                setIsLogin(true);
              }}
              className="w-full bg-teal-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-teal-700 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <ArrowRight className="w-5 h-5" />
              <span>العودة لتسجيل الدخول</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 font-['Tajawal'] ${isDarkMode ? 'bg-slate-950' : 'bg-[#fcfdfe]'}`} dir="rtl">
      <div className={`w-full max-w-md rounded-[2.5rem] shadow-2xl border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800 shadow-teal-900/20' : 'bg-white border-slate-50 shadow-teal-100/50'}`}>
        <div className="bg-teal-600 p-8 lg:p-10 text-center text-white relative">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4 backdrop-blur-md">
            <BrainCircuit className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-black mb-1">DentaManage AI</h1>
          <p className="text-teal-50 text-sm opacity-80">نظام إدارة عيادة الأسنان الذكي</p>
        </div>

        <div className="p-8 lg:p-10 space-y-5">
          <div className="text-center mb-6">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
            </h2>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl text-xs font-bold text-center border border-red-100 dark:border-red-900/50 animate-in shake duration-300">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 mr-1">البريد الإلكتروني</label>
                <div className="relative group">
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="example@clinic.com"
                    className={`w-full border rounded-2xl py-4 pl-4 pr-12 outline-none focus:ring-4 focus:ring-teal-500/10 transition-all text-right text-sm z-10 relative ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Mail className="absolute top-1/2 right-4 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none z-20" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 mr-1">كلمة المرور</label>
                <div className="relative group">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder="ادخل كلمة المرور"
                    dir="ltr"
                    className={`w-full border rounded-2xl py-4 pl-12 pr-12 outline-none focus:ring-4 focus:ring-teal-500/10 transition-all text-left text-sm z-10 relative ${isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-100 text-slate-800'}`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock className="absolute top-1/2 right-4 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none z-20" />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors p-1 z-30"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-start gap-2 px-1">
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <div className="w-10 h-5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
              <span className="text-xs font-bold text-slate-500">تذكرني</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-teal-700 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                isLogin ? 'دخول' : 'تسجيل'
              )}
            </button>
          </form>

          <div className="pt-4 text-center">
            <button
              type="button"
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-sm font-bold text-teal-600 hover:underline"
            >
              {isLogin ? 'ليس لديك حساب؟ سجل الآن' : 'لديك حساب بالفعل؟ سجل دخولك'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
