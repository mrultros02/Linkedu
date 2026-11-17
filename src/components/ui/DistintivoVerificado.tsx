// Única excepción en la que el color de marca se usa como icono con significado:
// verificación = promesa de la plataforma. docs/guia-visual.md
export function DistintivoVerificado() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0 text-brand-600"
      fill="currentColor"
      role="img"
      aria-label="Empresa verificada por dominio de correo"
    >
      <path d="M12 2 5 5v6c0 4.4 3 8.3 7 9.3 4-1 7-4.9 7-9.3V5l-7-3Z" opacity=".15" />
      <path
        d="M12 2 5 5v6c0 4.4 3 8.3 7 9.3 4-1 7-4.9 7-9.3V5l-7-3Zm3.6 7.4-4.3 4.3a1 1 0 0 1-1.4 0L8 11.8a1 1 0 0 1 1.4-1.4l1.2 1.2 3.6-3.6a1 1 0 0 1 1.4 1.4Z"
        fillRule="evenodd"
      />
    </svg>
  );
}
