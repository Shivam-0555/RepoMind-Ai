
import { Router } from "express";
import { getRepository } from "../controllers/github.controller";

const router = Router();

router.post("/repository", getRepository);

export default router;
