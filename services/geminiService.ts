
import { GoogleGenAI, Type } from "@google/genai";
import { StudentGrading } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const gradingSchema = {
  type: Type.OBJECT,
  properties: {
    studentName: { type: Type.STRING, description: "Name of the student found on the page" },
    studentId: { type: Type.STRING, description: "Identification number of the student" },
    totalMarksAwarded: { type: Type.NUMBER, description: "Total score given to the student for this page" },
    totalMaxMarks: { type: Type.NUMBER, description: "The maximum possible marks for this page" },
    feedbackSummary: { type: Type.STRING, description: "General teacher comment for the whole page" },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          questionNumber: { type: Type.STRING, description: "The question identifier (e.g., 1, 2a, etc.)" },
          status: { type: Type.STRING, enum: ["Correct", "Partial", "Incorrect"], description: "The correctness of the solution" },
          teacherFeedback: { type: Type.STRING, description: "Specific explanation of why it was marked this way" },
          marksAwarded: { type: Type.NUMBER, description: "Score for this specific question" },
          maxMarks: { type: Type.NUMBER, description: "Max possible for this question" }
        },
        required: ["questionNumber", "status", "teacherFeedback", "marksAwarded", "maxMarks"]
      }
    }
  },
  required: ["studentName", "studentId", "totalMarksAwarded", "totalMaxMarks", "feedbackSummary", "questions"]
};

export async function gradeMathPage(imageBase64: string, pageNum: number): Promise<StudentGrading> {
  const model = "gemini-3-flash-preview";
  
  // Clean base64 string
  const base64Data = imageBase64.split(',')[1];

  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        parts: [
          {
            text: `You are a professional and encouraging mathematics teacher.
            Evaluate the student's work in the provided image.
            1. Solve each math question on the page.
            2. Compare your solution with the student's handwritten work.
            3. Award marks based on correctness and logical flow.
            4. Provide constructive feedback for mistakes.
            5. Identify the student's Name and ID from the top of the paper.
            
            Return the grading in a strict JSON format matching the requested schema.`
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Data
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: gradingSchema,
      temperature: 0.1, // Keep it deterministic for grading
    }
  });

  const result: StudentGrading = JSON.parse(response.text || '{}');
  return { ...result, pageNumber: pageNum, imageUri: imageBase64 };
}
