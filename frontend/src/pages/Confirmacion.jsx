// src/pages/Confirmation.jsx
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle,
  Home,
  MessageCircle,
  Printer,
  Snowflake,
} from "lucide-react";
import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";

const WHATSAPP_NUMBER = "573174262521";

const PAYMENT_LABELS = {
  tarjeta: "Tarjeta de crédito / débito",
  pse: "PSE / Transferencia",
  efectivo: "Pago contra entrega",
};

export default function Confirmation() {
  const location = useLocation();
  const pedido = location.state?.pedido;

  if (!pedido) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 pb-16 pt-28 text-[#232A56]">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-[#232A56]/10">
          <AlertTriangle
            className="mx-auto mb-4 text-[#DD7126]"
            size={44}
          />
          <h1 className="text-xl font-semibold text-[#232A56]">
            No se encontró información del pedido
          </h1>
          <p className="mt-2 mb-6 text-sm text-[#232A56]/65">
            Parece que intentaste acceder al comprobante directamente o la
            sesión de compra expiró.
          </p>
          <Link
            to="/"
            className="inline-block rounded-full bg-[#232A56] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#DD7126]"
          >
            Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  const {
    id,
    numero_pedido,
    fecha_creacion,
    datos_envio,
    items,
    total,
    costo_envio,
    descuento,
    cupon,
  } = pedido;

  const invoiceCode = `FAC-${numero_pedido || id}`;
  const totalPagado = Number(total || 0);
  const subtotalReal = Array.isArray(items)
    ? items.reduce(
        (acc, item) =>
          acc + Number(item.precio_unitario || 0) * Number(item.cantidad || 1),
        0
      )
    : 0;

  const descuentoReal = Number(descuento || 0);
  const envioReal =
    costo_envio !== undefined && costo_envio !== null
      ? Number(costo_envio)
      : Math.max(0, totalPagado + descuentoReal - subtotalReal);

  const metodoPagoTexto =
    PAYMENT_LABELS[datos_envio?.metodoPago] ||
    datos_envio?.metodoPago ||
    "Confirmado";

  const handlePrint = () => {
    window.print();
  };

  const whatsappShareUrl = useMemo(() => {
    const lines = [
      `Hola Expomarket, acabo de confirmar mi pedido *${invoiceCode}*.`,
      `Cliente: ${datos_envio?.nombre || ""}`,
      `Total: $${totalPagado.toLocaleString("es-CO")} COP`,
    ];
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [invoiceCode, datos_envio?.nombre, totalPagado]);

  return (
    <main className="min-h-screen bg-[#FAF9F6] pb-20 pt-24 text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56] print:bg-white print:py-0">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* SECCIÓN 1: MENSAJE DE ÉXITO (oculto al imprimir) */}
        <div className="mb-8 text-center print:hidden">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-4 inline-flex rounded-full bg-emerald-100 p-4 text-emerald-700"
          >
            <CheckCircle size={44} />
          </motion.div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F93B9]">
            <Snowflake className="h-3.5 w-3.5 text-[#DD7126]" />
            Orden registrada · Cadena de frío
          </span>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#232A56] sm:text-4xl">
            ¡Tu pedido ha sido confirmado!
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#232A56]/65">
            Hemos registrado tu compra con éxito. A continuación puedes
            visualizar, imprimir o compartir tu comprobante.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#DD7126] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#232A56]"
            >
              <Printer size={16} /> Imprimir / Guardar PDF
            </button>
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#0F93B9]/40 bg-white px-5 py-2.5 text-xs font-semibold text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
            >
              <MessageCircle size={16} /> Enviar por WhatsApp
            </a>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#232A56] ring-1 ring-[#232A56]/15 transition-colors hover:border-[#232A56]"
            >
              <Home size={16} /> Ir al inicio
            </Link>
          </div>
        </div>

        {/* SECCIÓN 2: FACTURA (adaptada para impresión) */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-[#232A56]/10 print:rounded-none print:shadow-none print:ring-0"
        >
          <div className="bg-[#232A56] px-8 py-7 text-white print:bg-white print:px-0 print:py-4 print:text-[#232A56]">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F93B9]">
                  Comprobante electrónico
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                  EXPOMAR GRUPO GRB
                </h2>
                <p className="mt-1 text-xs text-white/65 print:text-[#232A56]/65">
                  NIT: 900.123.456-1 · Cali, Valle del Cauca
                </p>
              </div>
              <div className="sm:text-right">
                <span className="mb-2 inline-block rounded-full bg-[#DD7126] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white print:border print:border-[#232A56]/30 print:bg-transparent print:text-[#232A56]">
                  Factura de venta
                </span>
                <p className="text-lg font-semibold tabular-nums">
                  {invoiceCode}
                </p>
                <p className="mt-0.5 text-xs text-white/65 print:text-[#232A56]/65">
                  Emisión:{" "}
                  {fecha_creacion
                    ? new Date(fecha_creacion).toLocaleDateString("es-CO")
                    : new Date().toLocaleDateString("es-CO")}
                </p>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-10 print:px-0 print:py-6">
            {/* Datos de contacto y envío */}
            <div className="grid grid-cols-1 gap-8 border-b border-[#232A56]/10 pb-8 text-sm sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F93B9]">
                  Facturado a
                </h3>
                <p className="font-semibold text-[#232A56]">
                  {datos_envio?.nombre}
                </p>
                <p className="text-[#232A56]/65">{datos_envio?.email}</p>
                <p className="text-[#232A56]/65">
                  Tel: {datos_envio?.telefono}
                </p>
                <p className="mt-2 text-xs text-[#232A56]/60">
                  Método: <strong className="text-[#232A56]">{metodoPagoTexto}</strong>
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F93B9]">
                  Dirección de entrega
                </h3>
                <p className="text-[#232A56]/80">{datos_envio?.direccion}</p>
                <p className="text-[#232A56]/80">
                  {datos_envio?.ciudad}, {datos_envio?.departamento}
                </p>
                {datos_envio?.notasEntrega && (
                  <p className="mt-2 rounded-xl bg-[#FAF9F6] px-3 py-2 text-xs text-[#232A56]/70 ring-1 ring-[#232A56]/10">
                    Nota: {datos_envio.notasEntrega}
                  </p>
                )}
              </div>
            </div>

            {/* Tabla de artículos */}
            <div className="py-8">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#232A56]/15 text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/55">
                    <th className="pb-3">Producto</th>
                    <th className="pb-3 text-center">Cant.</th>
                    <th className="pb-3 text-right">Unitario</th>
                    <th className="pb-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232A56]/10 text-sm">
                  {items?.map((item, index) => {
                    const unit = Number(item.precio_unitario || 0);
                    const qty = Number(item.cantidad || 1);
                    return (
                      <tr key={item.id || index}>
                        <td className="py-4 font-medium text-[#232A56]">
                          {item.producto_nombre}
                        </td>
                        <td className="py-4 text-center tabular-nums text-[#232A56]/80">
                          {qty}
                        </td>
                        <td className="py-4 text-right tabular-nums text-[#232A56]/80">
                          ${unit.toLocaleString("es-CO")}
                        </td>
                        <td className="py-4 text-right font-semibold tabular-nums text-[#232A56]">
                          ${(unit * qty).toLocaleString("es-CO")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totales finales */}
            <div className="flex justify-end border-t border-[#232A56]/15 pt-6">
              <div className="w-full space-y-3 text-sm sm:w-72">
                <div className="flex justify-between text-[#232A56]/75">
                  <span>Subtotal</span>
                  <span className="font-medium tabular-nums text-[#232A56]">
                    ${subtotalReal.toLocaleString("es-CO")}
                  </span>
                </div>
                <div className="flex justify-between text-[#232A56]/75">
                  <span>Envío</span>
                  <span className="font-medium tabular-nums text-[#232A56]">
                    {envioReal <= 0
                      ? "Gratis"
                      : `$${envioReal.toLocaleString("es-CO")}`}
                  </span>
                </div>
                {descuentoReal > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-[#0F93B9]">
                    <span>
                      Cupón {cupon?.codigo ? `(${cupon.codigo})` : ""}
                    </span>
                    <span className="tabular-nums">
                      -${descuentoReal.toLocaleString("es-CO")}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-dashed border-[#232A56]/20 pt-3 text-base font-semibold text-[#232A56]">
                  <span>Total pagado</span>
                  <span className="text-xl tabular-nums text-[#DD7126]">
                    ${totalPagado.toLocaleString("es-CO")} COP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.article>
      </div>
    </main>
  );
}
