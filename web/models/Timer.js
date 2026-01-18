import mongoose from "mongoose";

const timerSchema = new mongoose.Schema({
  shop: { type: String, required: true, index: true },
  name: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  promotionText: { type: String, required: true },
  backgroundColor: { type: String, default: "#ff6b6b" },
  textColor: { type: String, default: "#ffffff" },
  timerSize: { type: String, default: "Medium" },
  position: { type: String, default: "Top" },
  urgencyNotification: { type: String, default: "Color pulse" },
  urgencyMinutes: { type: Number, default: 5 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const Timer = mongoose.model("Timer", timerSchema);

export default Timer;
