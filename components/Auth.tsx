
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
import { BrainCircuit, Mail, Lock, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      // Set persistence based on "Remember Me" checkbox
      await setPersistence(
        auth, 
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );

      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        // Check if email is verified
        if (!userCredential.user.emailVerified) {
          setVerificationEmail(userCredential.user.email || email);
          await signOut(auth);
          setNeedsVerification(true);
          return;
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Send verification email
        await sendEmailVerification(userCredential.user);
        setVerificationEmail(userCredential.user.email || email);
        // Sign out until they verify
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

  // Verification Screen View
  if (needsVerification) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfdfe] p-4 font-['Tajawal']" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-teal-100/50 border border-slate-50 overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          <div className="bg-teal-600 p-8 lg:p-10 text-center text-white">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-full mb-4 backdrop-blur-md">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-black mb-2">تأكيد البريد الإلكتروني</h1>
          </div>
          
          <div className="p-8 lg:p-10 text-center space-y-6">
            <div className="space-y-3">
              <p className="text-slate-600 leading-relaxed">
                لقد أرسلنا إليك رسالة تأكيد إلكترونية إلى <span className="font-bold text-teal-600">{verificationEmail}</span>.
              </p>
              <p className="text-slate-500 text-sm">
                يرجى تأكيدها ثم تسجيل الدخول للوصول إلى لوحة التحكم.
              </p>
            </div>

            <button
              onClick={() => {
                setNeedsVerification(false);
                setIsLogin(true);
              }}
              className="w-full bg-teal-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-teal-100 hover:bg-teal-700 active:scale-95 transition-all flex items-center justify-center gap-2"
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
    <div className="min-h-screen flex items-center justify-center bg-[#fcfdfe] p-4 font-['Tajawal']" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-teal-100/50 border border-slate-50 overflow-hidden">
        <div className="bg-teal-600 p-8 lg:p-10 text-center text-white relative">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4 backdrop-blur-md">
            <BrainCircuit className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-black mb-1">DentaManage AI</h1>
          <p className="text-teal-50 text-sm opacity-80">نظام إدارة عيادة الأسنان الذكي</p>
        </div>

        <div className="p-8 lg:p-10 space-y-5">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
            </h2>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-xs font-bold text-center border border-red-100 animate-in shake duration-300">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 mr-1">البريد الإلكتروني</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="name@clinic.com"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-4 pr-12 outline-none focus:ring-2 focus:ring-teal-100 transition-all text-right text-sm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Mail className="absolute top-1/2 right-4 -translate-y-1/2 w-5 h-5 text-slate-300" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 mr-1">كلمة المرور</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-4 pr-12 outline-none focus:ring-2 focus:ring-teal-100 transition-all text-right text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock className="absolute top-1/2 right-4 -translate-y-1/2 w-5 h-5 text-slate-300" />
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
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
              <span className="text-xs font-bold text-slate-500">تذكرني</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-teal-100 hover:bg-teal-700 active:scale-95 transition-all flex items-center justify-center gap-2"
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
