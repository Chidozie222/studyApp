const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateExplanation = async (topic) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' }, { apiVersion: 'v1beta' });
    const prompt = `
      Explain the topic "${topic}" for a student in structured sections:
      1. Definition
      2. Key Concepts
      3. Examples
      4. Common Mistakes
      5. Summary
      
      Make it simple, engaging, and easy to understand. Format the output as clean text with clear section headers.
    `;

    console.log(`Generating explanation for topic: ${topic}`);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini Explanation Error:', error.message);
    throw error;
  }
};

const generateQuestions = async (topic, count = 10) => {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  }, { apiVersion: 'v1beta' });
  
  const prompt = `
    Generate ${count} multiple-choice questions on the topic "${topic}".
    The output MUST be a JSON array of objects, where each object has:
    - questionText: The string of the question.
    - options: An array of exactly 4 strings.
    - correctAnswer: The string matching one of the options.
    - explanation: A brief explanation of why that answer is correct.
    - difficulty: One of "easy", "medium", or "hard".

    Mix the difficulty levels. Return ONLY the JSON array.
  `;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  try {
    return JSON.parse(text);
  } catch (error) {
    console.error('Error parsing AI response:', text);
    throw new Error('Failed to generate questions in correct format');
  }
};

module.exports = {
  generateExplanation,
  generateQuestions
};
