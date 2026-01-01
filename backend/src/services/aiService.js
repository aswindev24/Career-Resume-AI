const grokClient = require('../config/grokClient');

const parseResumeWithAI = async (pdfText) => {
  const prompt = `
You are an advanced Resume Parsing AI.

Your job is to extract structured information from the following resume text.
The output must ONLY be valid JSON. Do not include explanations.

---------------  
PDF CONTENT BELOW  
---------------
${pdfText}
---------------

Return strictly this JSON structure:

{
  "personalInfo": {
    "fullName": "",
    "email": "",
    "phone": "",
    "linkedin": "",
    "github": ""
  },
  "summary": "",
  "skills": [],
  "experiences": [
    {
      "jobTitle": "",
      "company": "",
      "startDate": "",
      "endDate": "",
      "description": ""
    }
  ],
  "education": [
    {
      "degree": "",
      "institution": "",
      "year": ""
    }
  ],
  "projects": [
    {
      "title": "",
      "description": "",
      "techStack": []
    }
  ],
  "certifications": [
    {
      "name": "",
      "year": "",
      "issuer": ""
    }
  ]
}

RULES:
- Do NOT guess missing information.
- Do NOT hallucinate details.
- If not available, return empty strings or empty arrays.
- Return ONLY the JSON.
`;

  try {
    const chatCompletion = await grokClient.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant', // or another available Groq model
      temperature: 0,
    });

    const content = chatCompletion.choices[0]?.message?.content || "{}";
    // Sanitize in case of markdown code blocks
    const jsonStr = content.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("AI Parse Error:", error);
    throw new Error('Failed to parse resume with AI');
  }
};

module.exports = { parseResumeWithAI };
