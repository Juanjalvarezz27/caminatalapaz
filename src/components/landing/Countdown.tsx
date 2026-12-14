"use client";

import { useEffect, useState } from "react";
import { EVENT_CONFIG } from "@/config/event";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  finished: boolean;
}

const TARGET_TIMESTAMP = new Date(EVENT_CONFIG.eventDateIso).getTime();

function computeTimeLeft(now: number): TimeLeft {
  const diff = TARGET_TIMESTAMP - now;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, finished: false };
}

export function Countdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(computeTimeLeft(Date.now()));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  if (timeLeft?.finished) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-[#1FB5D6]/40 bg-[#1FB5D6]/15 px-5 py-2.5 text-sm font-semibold text-white">
        ¡La Carrera 10K Trujillo está en marcha!
      </div>
    );
  }

  const units = [
    { label: "Días", value: timeLeft ? String(timeLeft.days) : "--" },
    {
      label: "Horas",
      value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--",
    },
    {
      label: "Min",
      value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--",
    },
    {
      label: "Seg",
      value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--",
    },
  ];

  return (
    <div
      className="grid grid-cols-4 gap-2.5 sm:gap-3.5"
      aria-label="Cuenta regresiva hasta la salida"
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex flex-col items-center rounded-[20px] border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-md sm:px-5 sm:py-4"
        >
          <span className="text-2xl font-extrabold tabular-nums tracking-tight text-white sm:text-3xl">
            {unit.value}
          </span>
          <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-white/75 sm:text-xs">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
