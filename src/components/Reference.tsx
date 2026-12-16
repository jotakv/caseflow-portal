/** Referencia pública de la solicitud (p. ej. "CF-000123"), aislada como identificador. */
export default function Reference({ value }: { value: string }) {
  return (
    /* bidi-fixed: la referencia es un identificador de máquina que se lee siempre de izquierda a derecha; verify=ltr,rtl */
    <span className="ref" dir="ltr">
      {value}
    </span>
  )
}
