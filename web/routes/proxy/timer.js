import express from "express";
import Timer from "../../models/Timer.js";

const router = express.Router();

const proxyHandler = async (req, res) => {
  try {
    let shop = req.query.shop || req.get("X-Shopify-Shop-Domain");

    if (Array.isArray(shop)) shop = shop[0];

    if (!shop && req.headers.referer) {
      try {
        const url = new URL(req.headers.referer);
        shop = url.hostname;
      } catch (e) {}
    }

    if (!shop) {
      return res.status(400).json({ error: "Shop parameter required" });
    }

    const now = new Date();

    const timer = await Timer.findOne({
      shop,
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    });

    res.json(timer || null);
  } catch (error) {
    console.error("Proxy error:", error);
    res.status(500).json({ error: error.message });
  }
};

router.get("/active", proxyHandler);
router.get("/timer/active", proxyHandler);
router.get("/apps/timer/active", proxyHandler);

export default router;
