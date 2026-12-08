
import { Router } from "express";

import {
  getRepository,
  getRepositoryFiles
} from "../controllers/github.controller";

const router = Router();

// Fetch repository metadata
router.post("/repository", getRepository);

// Fetch repository source code files
router.post("/repository/files", getRepositoryFiles);

export default router;
