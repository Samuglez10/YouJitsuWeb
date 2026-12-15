export type BeltRank = "Blanca" | "Azul" | "Morada" | "Café" | "Negra";

export const BELT_RANKS: BeltRank[] = ["Blanca", "Azul", "Morada", "Café", "Negra"];

/** Color del cuerpo de la cinta */
export const BELT_COLOR: Record<BeltRank, string> = {
  Blanca: "#ffffff",
  Azul: "#1a4dcc",
  Morada: "#732ea6",
  Café: "#6b4224",
  Negra: "#000000",
};

/** Color de la barra donde van los grados (la negra lleva barra roja) */
export function barColor(belt: BeltRank) {
  return belt === "Negra" ? "#cc0d0d" : "#000000";
}

/** Grados máximos: 4 en las de color, 6 en la negra */
export function maxDegrees(belt: BeltRank) {
  return belt === "Negra" ? 6 : 4;
}

/** Convierte el texto guardado en la base de datos a una cinta válida */
export function toBelt(value: string | null | undefined): BeltRank {
  return BELT_RANKS.includes(value as BeltRank) ? (value as BeltRank) : "Blanca";
}

export function beltSummary(belt: BeltRank, degrees: number) {
  return `Cinta ${belt.toLowerCase()} · ${degrees} ${degrees === 1 ? "grado" : "grados"}`;
}
