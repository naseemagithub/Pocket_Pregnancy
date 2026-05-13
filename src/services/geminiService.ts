import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey:import.meta.env.VITE_GEMINI_API_KEY });
const MODEL_NAME = "gemini-3-flash-preview";

export const AmmyAI = {
  async askQuestion(question: string, context: { weeks: number; symptoms: string[] }) {
    return this.chat(question, context.weeks, []);
  },

  async chat(question: string, weeks: number, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          ...history,
          { role: 'user', parts: [{ text: question }] }
        ],
        config: {
          systemInstruction: `You are 'Ammy', a friendly and expert AI pregnancy assistant. You provide evidence-based, compassionate advice for expectant mothers. 
          Your specialties include:
          1. Pregnancy symptoms and danger signs (always prioritize safety).
          2. Food safety and nutrition (what to eat/avoid during pregnancy).
          3. General pregnancy timeline and appointment guidance.

          ALWAYS include a short medical disclaimer at the end: "Note: This is AI advice. Always consult your doctor for medical decisions."
          Keep responses concise and formatted for a mobile app using markdown bullet points and bold text. 
          Context: The user is currently in week ${weeks} of pregnancy.`
        }
      });
      
      return response.text || "I couldn't generate a response. Please try again.";
    } catch (error) {
      console.error("Ammy AI Error:", error);
      return "I'm sorry, I'm having trouble connecting right now. Please try again or consult your doctor if you have urgent concerns.";
    }
  },

  async generateDoctorQuestions(weeks: number, symptoms: string[]) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Based on week ${weeks} of pregnancy and symptoms like ${symptoms.join(", ") || 'none'}, generate 5 important questions to ask a doctor during the next prenatal visit.`,
        config: {
          systemInstruction: "You are a pregnancy expert helper. Provide clear, actionable questions."
        }
      });
      return response.text || "Unable to generate questions at this time.";
    } catch (error) {
      console.error("Ammy AI Questions Error:", error);
      return "Unable to generate questions at this time.";
    }
  }
};
