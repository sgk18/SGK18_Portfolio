import type { Metadata } from "next";
import PlayExperience from "@/components/game/PlayExperience";
import VisitTracker from "@/components/providers/VisitTracker";

export const metadata: Metadata = {
  title: "Play | Suryachalam V M",
  description: "Fly through Suryachalam's portfolio as a 2D night-city game.",
};

export default function PlayPage() {
  return (
    <>
      <VisitTracker />
      <PlayExperience />
    </>
  );
}
