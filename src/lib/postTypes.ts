import { Dumbbell, Medal, Trophy, Swords, type LucideIcon } from "lucide-react";

export type PostType = "technique" | "training" | "competition" | "achievement";

export const POST_TYPES: { value: PostType; label: string; icon: LucideIcon }[] = [
  { value: "technique", label: "Técnica", icon: Swords },
  { value: "training", label: "Entrenamiento", icon: Dumbbell },
  { value: "competition", label: "Competencia", icon: Trophy },
  { value: "achievement", label: "Logro", icon: Medal },
];

export function postTypeInfo(type: string) {
  return POST_TYPES.find((t) => t.value === type) ?? POST_TYPES[1];
}
