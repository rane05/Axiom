import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

async function test() {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ text: "Hello" }],
    });
    console.log("SUCCESS:", response.text);
  } catch (error) {
    console.error("ERROR 1.5-flash:", error);
    try {
      const response2 = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ text: "Hello" }],
      });
      console.log("SUCCESS 2.5-flash:", response2.text);
    } catch (e2) {
      console.error("ERROR 2.5-flash:", e2);
    }
  }
}

test();
