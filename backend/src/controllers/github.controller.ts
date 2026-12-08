
import { Request, Response } from "express";

import {
  fetchRepository,
  fetchRepositoryFiles
} from "../services/github.service";

// STEP 1: Fetch repository metadata
export async function getRepository(req: Request, res: Response) {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "GitHub repository URL is required"
      });
    }

    const repository = await fetchRepository(url);

    return res.status(200).json({
      success: true,
      message: "Repository fetched successfully",
      data: repository
    });

  } catch (error: any) {
    const status = error.response?.status === 404 ? 404 : 400;

    return res.status(status).json({
      success: false,
      message:
        error.response?.status === 404
          ? "Repository not found or not public"
          : error.message || "Failed to fetch repository"
    });
  }
}

// STEP 2: Fetch repository source code files
export async function getRepositoryFiles(
  req: Request,
  res: Response
) {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "GitHub repository URL is required"
      });
    }

    const result = await fetchRepositoryFiles(url);

    return res.status(200).json({
      success: true,
      message: "Repository files fetched successfully",
      data: result
    });

  } catch (error: any) {
    const status = error.response?.status === 404 ? 404 : 400;

    return res.status(status).json({
      success: false,
      message:
        error.response?.status === 404
          ? "Repository not found or not public"
          : error.message || "Failed to fetch repository files"
    });
  }
}
