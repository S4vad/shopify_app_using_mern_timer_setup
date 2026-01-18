import express from "express";
import shopify from "../../shopify.js";
import {
  createTimer,
  getTimers,
  deleteTimer,
  toggleTimer,
} from "../../controllers/timer.controller.js";

const router = express.Router();

router.use(shopify.validateAuthenticatedSession());

router.post("/", createTimer);
router.get("/", getTimers);
router.delete("/:id", deleteTimer);
router.patch("/:id", toggleTimer);

export default router;
