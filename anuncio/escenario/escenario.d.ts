// El escenario expone estas cuatro funciones en la página (escenario.js).
// Se declaran aquí para que los guiones de `scripts/` las llamen con tipos.
declare global {
  interface Window {
    escenario: {
      montar(): void;
      precargar(): Promise<void>;
      pintar(fotograma: number): void;
      total(): number;
    };
  }
}

export {};
