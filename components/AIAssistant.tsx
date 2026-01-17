
import React, { useState } from 'react';
import { Sparkles, Send, BrainCircuit, Activity, FileText } from 'lucide-react';
import { analyzeTreatment } from '../services/geminiService';

const AIAssistant: React.FC = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const analysis = await analyzeTreatment({ age: 30, history: ['حساسية لثة'] }, input);
      setResult(analysis);
    } catch (error) {
      setResult('عذراً، حدث خطأ أثناء التحليل. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <header className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200 mb-2">
          <BrainCircuit className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800">مساعد التشخيص الذكي</h2>
        <p className="text-slate-500 max-w-lg mx-auto">
          استخدم قوة الذكاء الاصطناعي لتحليل الأعراض المعقدة والحصول على اقتراحات علاجية مبنية على أحدث المعايير الطبية.
        </p>
      </header>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
        <div className="space-y-4">
          <label className="text-sm font-bold text-slate-700 block">وصف الأعراض أو الحالة المرضية</label>
          <div className="relative">
            <textarea
              className="w-full h-40 p-5 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-100 transition-all text-slate-800 placeholder:text-slate-400"
              placeholder="مثال: مريض يعاني من ألم حاد في الضرس العلوي الأيسر عند شرب السوائل الباردة، مع وجود تورم بسيط في اللثة..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              onClick={handleAnalyze}
              disabled={loading || !input.trim()}
              className={`absolute bottom-4 left-4 flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all shadow-md ${
                loading || !input.trim() 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>بدء التحليل</span>
                  <Send className="w-4 h-4 rotate-180" />
                </>
              )}
            </button>
          </div>
        </div>

        {result && (
          <div className="mt-10 animate-in slide-in-from-top-4 duration-500">
            <div className="flex items-center gap-2 mb-4 text-blue-600 font-bold">
              <Sparkles className="w-5 h-5" />
              <h3>نتائج التحليل المقترحة:</h3>
            </div>
            <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 text-slate-700 leading-relaxed whitespace-pre-wrap prose prose-slate">
              {result}
            </div>
            <div className="mt-4 flex gap-4">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-all">
                <FileText className="w-4 h-4" />
                تصدير إلى ملف المريض
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-all">
                <Activity className="w-4 h-4" />
                إضافة خطة علاجية
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-800 mb-1">دقة عالية</h4>
          <p className="text-slate-500 text-xs">تحليل مبني على محرك Gemini 3 المتطور</p>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Activity className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-800 mb-1">توصيات فورية</h4>
          <p className="text-slate-500 text-xs">احصل على الرد في ثوانٍ معدودة</p>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-800 mb-1">خصوصية تامة</h4>
          <p className="text-slate-500 text-xs">بيانات المريض مشفرة ومحمية بالكامل</p>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
