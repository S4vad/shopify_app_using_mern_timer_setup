import "./index.css";
import { render } from "preact";
import { useState, useEffect, useCallback } from "preact/hooks";

function CountdownTimer() {
  const [timer, setTimer] = useState(null);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isUrgent, setIsUrgent] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTimer = useCallback(async () => {
    try {
      const shop =
        window.Shopify?.shop ||
        new URLSearchParams(window.location.search).get("shop") ||
        window.location.hostname;

      const response = await fetch(`/apps/timer/active?shop=${shop}`);

      if (!response.ok) {
        console.error(" Proxy request failed:", response.statusText);
        setLoading(false);
        return;
      }

      const data = await response.json();

      setTimer(data);
      setLoading(false);
    } catch (err) {
      console.error(" Error in fetchTimer:", err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimer();
  }, [fetchTimer]);

  useEffect(() => {
    if (!timer) return;

    const calculateTimeLeft = () => {
      const now = Date.now();
      const end = new Date(timer.endDate).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        setIsUrgent(false);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      const urgencyMinutes = timer.urgencyMinutes || 5;
      const urgent = days === 0 && hours === 0 && minutes < urgencyMinutes;

      setTimeLeft({ days, hours, minutes, seconds });
      setIsUrgent(urgent);
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  if (loading || !timer) return null;

  const sizeScale =
    timer.timerSize === "Large" ? 1.2 : timer.timerSize === "Small" ? 0.85 : 1;

  return (
    <div
      className={`px-4 py-4 sm:px-6 sm:py-5 rounded-xl text-center w-fit max-w-full mx-auto my-6 shadow-lg transition-all duration-300 ${
        isUrgent && timer.urgencyNotification === "Color pulse"
          ? "tw-animate-pulse-custom"
          : ""
      }`}
      style={{
        background: timer.backgroundColor,
        color: timer.textColor,
        transform: `scale(${sizeScale})`,
        transformOrigin: "center top",
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif",
      }}
    >
      <div className="text-[10px] sm:text-xs uppercase tracking-[0.15em] opacity-80 mb-2 font-bold">
        Your special offer ends in:
      </div>

      {timer.promotionText && (
        <div className="text-sm sm:text-base font-extrabold mb-4 leading-tight max-w-[300px] mx-auto">
          {timer.promotionText}
        </div>
      )}

      <div className="flex items-center justify-center gap-1 sm:gap-2">
        <TimerBlock value={timeLeft.days} label="DAYS" />
        <div className="text-lg sm:text-2xl font-black opacity-40 mb-4">:</div>
        <TimerBlock
          value={String(timeLeft.hours).padStart(2, "0")}
          label="HRS"
        />
        <div className="text-lg sm:text-2xl font-black opacity-40 mb-4">:</div>
        <TimerBlock
          value={String(timeLeft.minutes).padStart(2, "0")}
          label="MIN"
        />
        <div className="text-lg sm:text-2xl font-black opacity-40 mb-4">:</div>
        <TimerBlock
          value={String(timeLeft.seconds).padStart(2, "0")}
          label="SEC"
        />
      </div>

      {isUrgent && timer.urgencyNotification !== "None" && (
        <div className="mt-4 text-[10px] sm:text-xs font-black px-3 py-1 rounded-full bg-white/30 backdrop-blur-sm inline-flex items-center gap-1 animate-bounce tw-animate-blink-custom">
          <span className="text-base">🔥</span>
          ENDING SOON!
        </div>
      )}
    </div>
  );
}

const TimerBlock = ({ value, label }) => (
  <div className="flex flex-col items-center min-w-[40px] sm:min-w-[55px]">
    <div className="text-xl sm:text-3xl font-black leading-none mb-1 tabular-nums">
      {value}
    </div>
    <div className="text-[8px] sm:text-[10px] opacity-70 font-bold uppercase tracking-wider">
      {label}
    </div>
  </div>
);

function initTimer() {
  const container = document.getElementById("countdown-timer-widget");
  if (container) {
    render(<CountdownTimer />, container);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTimer);
} else {
  initTimer();
}

setTimeout(initTimer, 100);
