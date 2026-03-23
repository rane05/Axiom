import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import path from "path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Analysis from "./src/models/Analysis.js"; // Note: .js extension for ES modules if needed, or omitted if using ts-node/tsx properly. tsx handles it.

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/axiom";
mongoose.connect(MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB connection error:", err));

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Increase payload limit for base64 images
  app.use(express.json({ limit: "50mb" }));

  // API Routes
  app.post("/api/analyze", async (req, res) => {
    try {
      const { image, faceShapeDetected } = req.body; // Base64 image string and optional client-side face shape

      if (!image) {
        return res.status(400).json({ error: "Image is required" });
      }

      // Extract base64 data and mime type
      const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ error: "Invalid image format" });
      }

      const mimeType = matches[1];
      const base64Data = matches[2];

      const prompt = `
        You are an expert professional dermatologist and hairstylist. Analyze the provided image of a person's face and hair.
        ${faceShapeDetected ? `The client-side analysis has detected a face shape: ${faceShapeDetected}. Please incorporate this into your recommendations if accurate.` : ""}
        
        Provide a detailed, pro-level analysis and highly personalized recommendations.
        
        Analyze the following:
        1. Face Shape (e.g., oval, round, square, heart, diamond)
        2. Skin Condition (detect any visible issues like acne, dark spots, oiliness, dryness, or clear skin)
        3. Hair & Scalp Condition (detect hair density, hair type, and any visible scalp issues like dandruff)
        
        Based on the analysis, provide:
        1. Best hairstyles for their face shape and hair type.
        2. A personalized haircare routine.
        3. A personalized skincare routine.
        4. Specific solutions for any detected issues (like dandruff or acne).
        5. Budget-friendly product recommendations (India-focused, mention specific brands like Minimalist, Re'equil, Mamaearth, etc.).
        6. A simple daily routine (morning/night).
        
        Ensure the response is intelligent, structured, and feels like a premium consultation.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash", // Update to 2.5-flash to fix 404 error
        contents: [
          {
            parts: [
              {
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType,
                },
              },
              {
                text: prompt,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              face_shape: {
                type: Type.STRING,
                description: "The detected face shape.",
              },
              skin_issues: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of detected skin issues.",
              },
              hair_condition: {
                type: Type.STRING,
                description: "Description of hair density, type, and scalp condition.",
              },
              suggestions: {
                type: Type.OBJECT,
                properties: {
                  hairstyles: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Recommended hairstyles.",
                  },
                  haircare_routine: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Step-by-step haircare routine.",
                  },
                  skincare_routine: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Step-by-step skincare routine.",
                  },
                  specific_solutions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Solutions for detected issues.",
                  },
                  product_recommendations: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Budget-friendly product recommendations (India-focused).",
                  },
                  daily_routine: {
                    type: Type.OBJECT,
                    properties: {
                      morning: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      night: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
            required: ["face_shape", "skin_issues", "hair_condition", "suggestions"],
          },
        },
      });

      const analysisResult = JSON.parse(response.text || "{}");
      
      // Save to MongoDB
      const newAnalysis = new Analysis({
        image: image, // Store base64 for now, in pro prod we'd use S3/Cloudinary
        faceShape: analysisResult.face_shape,
        skinIssues: analysisResult.skin_issues,
        hairCondition: analysisResult.hair_condition,
        suggestions: analysisResult.suggestions,
      });
      await newAnalysis.save();
      
      res.json({ ...analysisResult, id: newAnalysis._id });
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  // Get History
  app.get("/api/history", async (req, res) => {
    try {
      const history = await mongoose.model("Analysis").find().sort({ createdAt: -1 }).limit(10);
      res.json(history);
    } catch (error) {
      console.error("History fetch error:", error);
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  // Serve static files in production
  if (process.env.NODE_ENV === "production") {
    const distPath = path.join(process.cwd(), "..", "frontend", "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
