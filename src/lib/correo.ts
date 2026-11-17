// Envío de correo. En local no se envía nada de verdad: se escribe en la consola
// del servidor. Cuando haya que enviar correos reales, solo cambia este archivo.
type Correo = {
  para: string;
  asunto: string;
  cuerpo: string;
};

export async function enviarCorreo({ para, asunto, cuerpo }: Correo): Promise<void> {
  console.log(
    [
      "",
      "─".repeat(70),
      "CORREO SIMULADO (en local no se envía de verdad)",
      `Para:   ${para}`,
      `Asunto: ${asunto}`,
      "",
      cuerpo,
      "─".repeat(70),
      "",
    ].join("\n"),
  );
}
