"use client";

import { useEffect, useState } from "react";
import { startOfDay } from "./date";

export function useToday() {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(startOfDay(new Date()));
  }, []);

  return today;
}
