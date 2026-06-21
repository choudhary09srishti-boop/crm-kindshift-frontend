import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Play, Square, Clock } from "lucide-react";

const STORAGE_KEY = "time-tracker-today";
const START_KEY = "time-tracker-start";

export function TimeTracker() {
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [totalToday, setTotalToday] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // On mount: restore saved total and check if timer was running
  useEffect(() => {
    const saved = parseInt(localStorage.getItem(STORAGE_KEY) || "0");
    setTotalToday(saved);

    const startTime = localStorage.getItem(START_KEY);
    if (startTime) {
      // Timer was running before refresh — calculate elapsed seconds
      const elapsed = Math.floor((Date.now() - parseInt(startTime)) / 1000);
      setSeconds(elapsed);
      setIsRunning(true);
    }
  }, []);

  // Interval tick
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const handleStart = () => {
    localStorage.setItem(START_KEY, Date.now().toString());
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
    localStorage.removeItem(START_KEY);
    const newTotal = totalToday + seconds;
    setTotalToday(newTotal);
    localStorage.setItem(STORAGE_KEY, newTotal.toString());
    setSeconds(0);
  };

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const formatHours = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const productivePercent = Math.min(Math.round(((totalToday + seconds) / (8 * 3600)) * 100), 100);

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="rounded-xl p-2" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
          <Clock className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold">Time Tracker</p>
          <p className="text-xs text-muted-foreground">Track your productive hours</p>
        </div>
      </div>

      <div className="text-center my-4">
        <p className="text-4xl font-mono font-bold" style={{ color: isRunning ? "#7c3aed" : undefined }}>
          {formatTime(seconds)}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {isRunning ? "Timer running — will resume after refresh" : "Timer stopped"}
        </p>
      </div>

      <div className="flex justify-center mb-4">
        {!isRunning ? (
          <Button onClick={handleStart} className="gap-2 px-6" style={{ background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}>
            <Play size={14} /> Start Timer
          </Button>
        ) : (
          <Button onClick={handleStop} variant="destructive" className="gap-2 px-6">
            <Square size={14} /> Stop Timer
          </Button>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Today's total</span>
          <span className="font-semibold">{formatHours(totalToday + seconds)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Productive</span>
          <span className="font-semibold text-success">{productivePercent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${productivePercent}%`, background: "linear-gradient(135deg, #7c3aed, #2563eb)" }}
          />
        </div>
        <p className="text-[10px] text-muted-foreground text-center">Goal: 8 hours per day</p>
      </div>
    </div>
  );
}