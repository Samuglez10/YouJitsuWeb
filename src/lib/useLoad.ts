import { useEffect } from "react";

/**
 * Ejecuta `load` al abrir la pantalla y cada vez que cambie (como .task en SwiftUI).
 * Pasa una función hecha con useCallback para que no se repita en cada render.
 */
export function useLoad(load: () => Promise<void>) {
  useEffect(() => {
    // Se agenda para después del render; si la pantalla se cierra antes, se cancela
    const t = setTimeout(load);
    return () => clearTimeout(t);
  }, [load]);
}
