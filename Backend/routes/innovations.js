import express from "express";
import { fetchAndSaveInnovation, fetchRecentInnovations, fetchTrendingInnovations } from "../controllers/innovationsController.js";

const router = express.Router();

router.post("/save", fetchAndSaveInnovation);
router.get("/recent", fetchRecentInnovations);
router.get("/trending", fetchTrendingInnovations);

export default router;

