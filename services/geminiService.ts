import { GoogleGenAI, Type } from "@google/genai";
import { Distributor, Institution, Zone } from "../types";

// Safely retrieve API Key from various environment configurations
const getApiKey = (): string => {
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
      return (import.meta as any).env.VITE_API_KEY || '';
    }
    if (typeof process !== 'undefined' && process.env) {
      return process.env.API_KEY || process.env.REACT_APP_API_KEY || '';
    }
  } catch (e) {
    console.warn("Error reading environment variables", e);
  }
  return '';
};

const apiKey = getApiKey();
const ai = new GoogleGenAI({ apiKey });

// System instruction to ensure Gemini acts as a data generator for Taiwan medical context
const SYSTEM_INSTRUCTION = `You are a helpful assistant for a medical distribution management app in Taiwan. 
You are an expert in Taiwanese medical geography and institutions.
When asked to list institutions, simulate a search of the Taiwan Ministry of Health and Welfare (衛福部) registry data.
Provide realistic and accurate names and addresses.`;

// Old function for generic generation (can be kept or unused)
export const generateDemoData = async (): Promise<{ distributors: Distributor[], institutions: Institution[] }> => {
  // Keeping this for compatibility if needed, but the UI is changing to location-based
  return { distributors: [], institutions: [] };
};

export interface GeneratedInstitution {
    name: string;
    type: '醫學中心' | '區域醫院' | '地區醫院' | '診所' | '治療所';
    address: string;
}

export const fetchInstitutionsByLocation = async (city: string, district: string, subType: string): Promise<GeneratedInstitution[]> => {
  if (!apiKey) {
    console.warn("No API Key found.");
    return [];
  }

  const model = "gemini-3-flash-preview";
  
  // Prompt to get real-ish data from AI knowledge
  const prompt = `List 5 to 15 real medical institutions that MATCH the type "${subType}" located in ${city}${district} (Taiwan).
  
  CRITICAL INSTRUCTION:
  - If searching for "醫學中心" (Medical Center), only list top-tier Medical Centers.
  - If searching for "區域醫院" (Regional Hospital), list regional hospitals.
  - If searching for "地區醫院" (District Hospital), list local community hospitals.
  - If searching for "診所", ONLY list Clinics (診所). Focus on Orthopedics (骨科), Rehabilitation (復健科), or General Practice.
  - If searching for "治療所", ONLY list Therapy Centers (治療所).
  
  STRICT LOCATION RULE: 
  - The address MUST strictly contain "${district}" (e.g. "${city}${district}..."). 
  - Do NOT include institutions from neighboring districts.
  
  Simulate a search from official government data (衛福部) to get accurate names and addresses.
  
  Return a strictly valid JSON array where each object has:
  - "name": The full Chinese name of the institution.
  - "type": Must be EXACTLY "${subType}".
  - "address": The realistic street address in ${city}${district}.
  
  Do not markdown the output, just raw JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["醫學中心", "區域醫院", "地區醫院", "診所", "治療所"] },
              address: { type: Type.STRING }
            },
            required: ["name", "type", "address"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Gemini search error:", error);
    return [];
  }
};

export const parseRawImportData = async (rawData: string): Promise<any[]> => {
  if (!apiKey) return [];
  
  const model = "gemini-3-flash-preview";
  
  const prompt = `You are a data processing assistant.
  The user has provided raw data (from an Excel file, CSV, or pasted text) containing a list of Taiwan medical institutions.
  The data structure might be messy, irregular, or have different column orders.
  
  Your task:
  1. Identify the rows that represent medical institutions.
  2. Extract the following fields for each institution:
     - name: Institution Name (e.g., 台大醫院, 某某診所)
     - city: The City/County name (e.g., 臺北市, 高雄市). If missing, try to infer from address.
     - address: The full address.
     - type: The type of institution. Map it to one of these EXACT values: '醫學中心', '區域醫院', '地區醫院', '診所', '治療所'.
       - If it contains "醫學中心", map to '醫學中心'.
       - If it contains "醫院" but not medical center, map to '區域醫院' or '地區醫院' based on common knowledge (or default to '地區醫院' if unsure).
       - If it contains "診所", map to '診所'.
       - If it contains "治療所", map to '治療所'.
  
  3. Zone Inference:
     Based on the 'city', assign a 'zone':
     - "北部": 臺北市, 新北市, 基隆市, 桃園市, 新竹市, 新竹縣, 宜蘭縣
     - "中部": 苗栗縣, 臺中市, 彰化縣, 南投縣, 雲林縣
     - "南部": 嘉義市, 嘉義縣, 臺南市, 高雄市, 屏東縣, 澎湖縣
     - "東部": 花蓮縣, 臺東縣
  
  Raw Data:
  ${rawData.substring(0, 10000)} // Limit length to avoid token limits
  
  Return a JSON Array of objects.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              city: { type: Type.STRING },
              zone: { type: Type.STRING, enum: ["北部", "中部", "南部", "東部"] },
              address: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["醫學中心", "區域醫院", "地區醫院", "診所", "治療所"] }
            },
            required: ["name", "city", "zone", "address", "type"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Gemini parse error:", error);
    return [];
  }
}

export const analyzeCoverage = async (distributors: Distributor[], institutions: Institution[]): Promise<string> => {
    return "";
};