"use client";

// La mensajería no es en tiempo real (docs/producto.md): se actualiza al
// recargar "o cada pocos segundos". Esto es ese "cada pocos segundos", con lo
// mínimo: un `router.refresh()` periódico, que vuelve a pedir el Server
// Component del hilo sin perder lo que haya escrito en el campo.
// Se detiene mientras la pestaña está en segundo plano.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const CADA_MS = 5000;

export function ActualizacionAutomatica() {
  const router = useRouter();

  useEffect(() => {
    const temporizador = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, CADA_MS);
    return () => clearInterval(temporizador);
  }, [router]);

  return null;
}
