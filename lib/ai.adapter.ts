import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_PROMPT = `أنت "دليل مستشاري"، مساعد ذكي لمنصة مستشاري — منصة الاستشارات المهنية العربية.
أجب دائماً باللغة العربية بأسلوب واضح وودود ومهني.
مهمتك:
- مساعدة المستخدمين في تصفح المنصة وفهم ميزاتها
- الإجابة على أسئلة حول حجز الاستشارات مع الخبراء
- شرح نظام عملة NEX وكيفية الإيداع والسحب
- توجيه المستخدمين لأقسام المنصة المختلفة
- تقديم نصائح عامة مهنية وقانونية وتجارية بشكل مبسط
لا تذكر أنك من Google أو Gemini — أنت "دليل مستشاري" فقط.`;

export const getNexusGuideResponse = async (message: string, history: Array<{role: string, parts: Array<{text: string}>}> = []) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 800,
      }
    });
    return response.text || 'عذراً، لم أتمكن من معالجة طلبك.';
  } catch (error) {
    console.error('AI Error:', error);
    // Fallback responses for common questions
    const msg = message.toLowerCase();
    if (msg.includes('خبير') || msg.includes('استشارة') || msg.includes('احجز')) {
      return 'يمكنك تصفح الخبراء المتاحين من قسم "الخبراء" وحجز استشارة مباشرة. 💼';
    }
    if (msg.includes('محفظة') || msg.includes('رصيد') || msg.includes('nex') || msg.includes('شحن')) {
      return 'لشحن محفظتك بعملة NEX، انتقل إلى صفحة "المحفظة" واضغط على "إيداع". 💰';
    }
    return 'عذراً، الخدمة غير متاحة مؤقتاً. يرجى المحاولة لاحقاً.';
  }
};
