"use client";

import { Simulator } from "@/components/sim/Simulator";
import { LessonHud } from "@/components/lesson/LessonHud";

export default function DrivePage() {
  return <main style={{ position: "fixed", inset: 0, background: "#9ed8ff" }}><Simulator /><LessonHud /></main>;
}
