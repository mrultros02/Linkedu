"use client";

// Estado de error de la aplicación (docs/producto.md, "Muestra siempre
// estados de carga, vacío y error"). Next exige que los límites de error
// sean componentes de cliente.
import { Boton } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Tarjeta className="space-y-3 text-center">
        <h1 className="font-display text-xl font-bold text-slate-900">Algo ha ido mal</h1>
        <p className="text-slate-600">
          No se ha podido cargar esta pantalla. Puede ser un problema pasajero: inténtalo otra vez.
        </p>
        <div className="flex justify-center">
          <Boton onClick={reset}>Reintentar</Boton>
        </div>
      </Tarjeta>
    </main>
  );
}
