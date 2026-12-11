
import { Request, Response } from "express";
import { askRepoMind } from "../services/rag.service";

export async function chatController(
  req: Request,
  res: Response
) {
  try {
    const { question } = req.body;

    // Validate question
    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid question."
      });
    }

    console.log("\nReceived chat question:", question);

    // Run existing RAG pipeline
    const result = await askRepoMind(question.trim());

    return res.status(200).json({
      success: true,
      answer: result.answer,
      sources: result.sources
    });

  } catch (error) {
    console.error("Chat controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI response."
    });
  }
}
