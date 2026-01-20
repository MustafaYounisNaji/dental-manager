
import { GoogleGenAI, Type } from "@google/genai";

// Guideline: Create a new GoogleGenAI instance right before making an API call 
// to ensure it always uses the most up-to-date API key from the dialog.

export const getAIClinicAdvice = async (stats: any, currentContext: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `بصفتك مساعداً ذكياً لعيادة أسنان، حلل البيانات التالية: ${JSON.stringify(stats)}. السياق الحالي: ${currentContext}. قدم نصائح مختصرة لتحسين أداء العيادة باللغة العربية.`,
  });
  return response.text;
};

export const analyzeTreatment = async (patientData: any, symptoms: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `تحليل حالة مريض أسنان:
    البيانات: ${JSON.stringify(patientData)}
    الأعراض الحالية: ${symptoms}
    بناءً على الأعراض، ما هي التشخيصات المحتملة (بشكل استرشادي فقط) وما هي خطة العلاج المقترحة؟ أجب باللغة العربية بتنسيق منظم.`,
  });
  return response.text;
};

export const generatePatientSummary = async (patient: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `لخص تاريخ المريض الطبي وحالته لعيادة الأسنان: ${JSON.stringify(patient)}. اجعل الملخص مهنياً وموجزاً باللغة العربية.`,
  });
  return response.text;
};
