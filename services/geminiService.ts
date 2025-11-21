import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserProfile, AIResponse } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const optimizeProfile = async (profile: UserProfile): Promise<AIResponse> => {
  const ai = getClient();

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      headline: {
        type: Type.STRING,
        description: "A catchy, SEO-optimized LinkedIn headline (max 220 chars).",
      },
      about: {
        type: Type.STRING,
        description: "A professional summary (About section) written in first person, engaging and results-oriented.",
      },
      experiences: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            company: { type: Type.STRING },
            role: { type: Type.STRING },
            duration: { type: Type.STRING },
            optimizedDescription: {
              type: Type.STRING,
              description: "Bullet points using the STAR method (Situation, Task, Action, Result) formatted as a markdown string.",
            },
          },
        },
      },
      suggestedSkills: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "A list of 10 relevant skills based on the profile content.",
      },
      analysis: {
        type: Type.STRING,
        description: "A short 2-sentence critique of the original profile input.",
      },
    },
    required: ["headline", "about", "experiences", "suggestedSkills", "analysis"],
  };

  const prompt = `
    Act as a world-class Career Coach and LinkedIn Expert.
    Optimize the following LinkedIn profile data to be highly professional, engaging, and optimized for ATS (Applicant Tracking Systems).

    Input Data:
    Name: ${profile.fullName}
    Current Role: ${profile.currentRole}
    Target Role: ${profile.targetRole || 'Same as current'}
    Current Headline Input: ${profile.rawHeadline}
    Current About Input: ${profile.rawAbout}
    Skills Input: ${profile.skills.join(', ')}
    Experiences: ${JSON.stringify(profile.experiences)}
    Education: ${JSON.stringify(profile.education)}

    Guidelines:
    1. Headline: Should be punchy, include keywords related to the Target Role, and value proposition.
    2. About: Storytelling approach, hook the reader, highlight achievements, and incorporate educational background if relevant.
    3. Experiences: Rewrite descriptions to be results-oriented using action verbs. formatting as a list of bullet points.
    4. Maintain the original company names and dates/duration strictly.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        thinkingConfig: { thinkingBudget: 0 }, // Disable thinking for faster direct generation
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AIResponse;
  } catch (error) {
    console.error("Gemini Optimization Failed:", error);
    throw error;
  }
};

export const extractProfileFromResume = async (pdfBase64: string): Promise<Partial<UserProfile>> => {
  const ai = getClient();

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      fullName: { type: Type.STRING },
      currentRole: { type: Type.STRING, description: "The most recent job title." },
      rawHeadline: { type: Type.STRING, description: "Infer a headline from the most recent role or the resume header." },
      rawAbout: { type: Type.STRING, description: "The professional summary or objective from the resume." },
      skills: { type: Type.ARRAY, items: { type: Type.STRING } },
      experiences: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            company: { type: Type.STRING },
            role: { type: Type.STRING },
            duration: { type: Type.STRING },
            description: { type: Type.STRING, description: "The raw description of the role from the resume." },
          },
        },
      },
      education: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            school: { type: Type.STRING },
            degree: { type: Type.STRING },
            fieldOfStudy: { type: Type.STRING },
            year: { type: Type.STRING },
          },
        },
      },
    },
    required: ["fullName", "experiences", "skills", "education"],
  };

  const prompt = `
    Analyze the attached resume (PDF) and extract the user profile information into the specified JSON format.
    
    Guidelines:
    - Extract the full name.
    - Identify the current or most recent role.
    - Extract the professional summary into 'rawAbout'. If none exists, leave empty.
    - Extract all work experiences. Keep the description as close to the original text as possible (do not summarize yet).
    - Extract education details.
    - Extract a list of technical and soft skills.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: "application/pdf",
            data: pdfBase64,
          },
        },
        { text: prompt },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as Partial<UserProfile>;
  } catch (error) {
    console.error("Resume Parsing Failed:", error);
    throw error;
  }
};