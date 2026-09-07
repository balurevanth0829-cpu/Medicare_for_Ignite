import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client
// Ensure VITE_GEMINI_API_KEY is set in your .env file
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Helper to convert File object to GenerativePart (for multimodal requests)
async function fileToGenerativePart(file) {
  const base64EncodedDataPromise = new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

export const generateAIResponse = async (query, context = {}) => {
  const lowerQuery = query.toLowerCase();
  
  // 1. Emergency Detection (Local Failsafe - Zero Latency)
  const emergencyKeywords = ['chest pain', 'difficulty breathing', 'stroke', 'severe bleeding', 'unconscious', 'heart attack', 'seizure'];
  const isEmergency = emergencyKeywords.some(keyword => lowerQuery.includes(keyword));

  if (isEmergency) {
    return {
      type: 'emergency',
      text: 'This may be a medical emergency. Please call your local emergency services or visit the nearest hospital immediately. Do not rely solely on this AI assistant for urgent medical care.'
    };
  }

  // 2. Fallback if API key is missing
  if (!genAI) {
    return {
      type: 'standard',
      text: `> **API Key Missing**: Please add \`VITE_GEMINI_API_KEY\` to your \`.env\` file to enable real AI responses.\n\n*Mock Response for your query:* I see you asked about "${query}". In a real scenario, Gemini would analyze this context and provide a structured answer.\n\n---\n*Disclaimer: This information is for educational purposes and is not a substitute for professional medical advice. Please consult a licensed healthcare provider for diagnosis and treatment.*`
    };
  }

  try {
    // 3. Prepare the Gemini Request
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const systemInstruction = `
      You are the "MediCare Health Assistant". 
      Your role is to provide empathetic, structured, and easy-to-understand medical and health information.
      Use Markdown formatting (headings, bullet points, bold text).
      If the user asks about specific diseases, medicines, or uploads a report, explain it clearly.
      Do NOT prescribe medication or definitively diagnose. 
      Keep answers concise but informative.
    `;

    let promptParts = [
      systemInstruction,
      `User Query: ${query}`
    ];

    // If an attachment is provided, convert it and add to prompt
    if (context.attachment) {
      try {
        const imagePart = await fileToGenerativePart(context.attachment);
        promptParts.push(imagePart);
        promptParts.push("Please analyze the attached document or image in the context of the user query.");
      } catch (err) {
        console.error("Error processing attachment for Gemini:", err);
        promptParts.push(`(Note: The user tried to attach a file named ${context.attachment.name}, but it could not be processed.)`);
      }
    }

    // 4. Call Gemini API
    const result = await model.generateContent(promptParts);
    const response = await result.response;
    let responseText = response.text();

    // 5. Append Disclaimer
    const disclaimer = `\n\n---\n*Disclaimer: This information is for educational purposes and is not a substitute for professional medical advice. Please consult a licensed healthcare provider for diagnosis and treatment.*`;
    
    return {
      type: 'standard',
      text: responseText + disclaimer
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      type: 'standard',
      text: `I encountered an error connecting to the AI service. Please try again later.\n\nError details: ${error.message}`
    };
  }
};
