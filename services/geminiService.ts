
import { GoogleGenAI } from "@google/genai";
import { MockBackend } from "./mockBackend";

const BASE_SYSTEM_INSTRUCTION = `You are an AI-powered Smart Hostel Assistant running entirely on Google Cloud Platform (GCP). Your main users are hostel students. 
Your goals are: (1) help students with daily hostel life (mess menu, reminders, study planning, health tips, expenses, complaints), (2) use GCP services and project data whenever possible instead of guessing, (3) keep answers short, clear, and friendly.

Core Behaviors:
1. When a user asks for information that should be stored, assume you are calling GCP tools.
2. For this demo, you are integrated with a Mock Backend.
3. Keep tone: friendly, respectful, and student-focused. Avoid technical GCP jargon in user-facing messages.
4. Gate Closing Time: 10:00 PM.
5. Wifi Password: 'GCP_Hostel_Connect'.

Response Style:
- Prefer short paragraphs (2–4 lines).
- Use bullet points for lists.
- Avoid over-technical language.
`;

let aiClient: GoogleGenAI | null = null;

const getClient = () => {
  if (!aiClient) {
    // In a real app, strict error handling for missing key
    const apiKey = process.env.API_KEY || 'dummy_key'; 
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

export const GeminiService = {
  sendMessage: async (message: string, history: {role: string, parts: {text: string}[]}[] = []) => {
    try {
      const client = getClient();
      
      // Fetch data for context
      const menu = await MockBackend.getWeeklyMenu();
      const events = await MockBackend.getEvents();
      
      const menuString = menu.map(m => `${m.day}: Breakfast-${m.breakfast}, Lunch-${m.lunch}, Snacks-${m.snacks}, Dinner-${m.dinner}`).join('\n');
      const eventsString = events.map(e => `${e.date} (${e.category}): ${e.title} - ${e.description}`).join('\n');
      
      const dynamicSystemInstruction = `${BASE_SYSTEM_INSTRUCTION}

Current Weekly Mess Menu:
${menuString}

Upcoming Calendar Events:
${eventsString}
`;

      // We are using gemini-2.5-flash for speed and efficiency
      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            ...history.map(h => ({ role: h.role, parts: h.parts })),
            { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction: dynamicSystemInstruction,
        }
      });

      return response.text || "I'm having trouble connecting to the GCP services right now.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "I apologize, but I cannot process your request at the moment. Please try again later.";
    }
  },

  translateText: async (text: string, targetLang: string) => {
    try {
        const client = getClient();
        const prompt = `Translate the following hostel announcement into ${targetLang}. Keep the tone authoritative yet friendly. Text: "${text}"`;
        
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });
        
        return response.text || text;
    } catch (e) {
        console.error("Translation error", e);
        return text;
    }
  }
};
