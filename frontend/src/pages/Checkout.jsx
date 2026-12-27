// src/pages/Checkout.jsx
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

const FREE_SHIPPING_THRESHOLD = 150000;
const STANDARD_SHIPPING_COST = 8000;

function getUnitPrice(item) {
  const regular = Number(item?.precio || 0);
  const oferta = Number(item?.precio_oferta || 0);
  if (oferta > 0 && regular > 0 && oferta < regular) {
    return oferta;
  }
  return regular;
}

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const resumenDesdeCarrito = location.state?.resumenPedido;

  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
    ciudad: "Cali",
    departamento: "Valle del Cauca",
    notasEntrega: "",
    metodoPago: "tarjeta",
  });

  const esLocal =
    typeof window !== "undefined" && window.location.hostname === "localhost";
  const BASE_URL = esLocal
    ? "http://localhost:8000"
    : "https://ecommerce-dsr6.onrender.com";

  const [datosTarjeta, setDatosTarjeta] = useState({
    numero: "",
    vencimiento: "",
    cvv: "",
  });

  const [bancoPse, setBancoPse] = useState("");

  const handleChange = (e) => {
    if (errorBanner) setErrorBanner("");
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTarjetaChange = (e) => {
    if (errorBanner) setErrorBanner("");
    const { name, value } = e.target;
    if (name === "numero") {
      const digits = value.replace(/\D/g, "").slice(0, 16);
      setDatosTarjeta((prev) => ({ ...prev, numero: digits }));
      return;
    }
    if (name === "cvv") {
      const digits = value.replace(/\D/g, "").slice(0, 4);
      setDatosTarjeta((prev) => ({ ...prev, cvv: digits }));
      return;
    }
    setDatosTarjeta((prev) => ({ ...prev, [name]: value }));
  };

  const itemsSource = useMemo(
    () => (cart.length > 0 ? cart : resumenDesdeCarrito?.items || []),
    [cart, resumenDesdeCarrito]
  );

  const subtotal = useMemo(() => {
    if (resumenDesdeCarrito && cart.length === 0) {
      return Number(resumenDesdeCarrito.subtotal || 0);
    }
    return itemsSource.reduce(
      (acc, item) => acc + getUnitPrice(item) * Number(item.cantidad || 1),
      0
    );
  }, [itemsSource, resumenDesdeCarrito, cart.length]);

  const envio =
    resumenDesdeCarrito && cart.length === 0
      ? Number(resumenDesdeCarrito.costoEnvio || 0)
      : subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0
        ? 0
        : STANDARD_SHIPPING_COST;

  const descuento = Number(resumenDesdeCarrito?.descuento || 0);
  const cuponAplicado = resumenDesdeCarrito?.cupon || null;
  const total = Math.max(0, subtotal + envio - descuento);

  const formattedCardNumber = datosTarjeta.numero
    .replace(/(\d{4})(?=\d)/g, "$1 ")
    .trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorBanner("");

    if (itemsSource.length === 0) {
      setErrorBanner("Tu carrito está vacío. Agrega productos antes de pagar.");
      return;
    }

    if (form.metodoPago === "pse" && !bancoPse) {
      setErrorBanner(
        "Selecciona tu banco para continuar con la transacción PSE."
      );
      return;
    }

    if (form.metodoPago === "tarjeta" && datosTarjeta.numero.length < 13) {
      setErrorBanner("Ingresa un número de tarjeta válido.");
      return;
    }

    setLoading(true);

    const pedidoData = {
      datos_envio: form,
      items: itemsSource.map((item) => ({
        producto_id: item.id,
        producto_nombre: item.nombre,
        cantidad: Number(item.cantidad || 1),
        precio_unitario: getUnitPrice(item),
      })),
      cupon: cuponAplicado,
      descuento,
      costo_envio: envio,
      total,
    };

    try {
      const response = await fetch(`${BASE_URL}/api/pedidos/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pedidoData),
      });

      if (response.ok) {
        const pedidoCreado = await response.json();
        clearCart();
        navigate("/confirmacion", { state: { pedido: pedidoCreado } });
      } else {
        const err = await response.json().catch(() => ({}));
        setErrorBanner(err.error || "No se pudo procesar el pedido.");
      }
    } catch (error) {
      console.error("Error de red:", error);
      setErrorBanner("Error de conexión con el servidor. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6] pb-20 pt-24 text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56] md:pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#232A56]/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/carrito"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#232A56]/65 transition-colors hover:text-[#DD7126]"
            >
              <ChevronLeft size={15} /> Volver al carrito
            </Link>
            <h1 className="flex items-center gap-2.5 text-3xl font-semibold tracking-tight text-[#232A56]">
              <Snowflake className="h-6 w-6 text-[#0F93B9]" />
              Finalizar pedido
            </h1>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#232A56] ring-1 ring-[#232A56]/15">
            <Lock size={14} className="text-[#DD7126]" />
            Pago cifrado · Cadena de frío
          </div>
        </div>

        <AnimatePresence>
          {errorBanner && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs font-semibold text-rose-700"
            >
              <div className="flex items-center gap-2">
                <XCircle size={16} className="shrink-0 text-rose-600" />
                <span>{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner("")}
                className="underline"
              >
                Cerrar
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* COLUMNA IZQUIERDA: FORMULARIOS */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 lg:col-span-7"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Sección 1: Datos de Envío */}
              <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#232A56]/10 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F93B9]/10 text-[#0F93B9]">
                    <Truck size={19} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F93B9]">
                      Paso 1
                    </span>
                    <h2 className="text-xl font-semibold text-[#232A56]">
                      Información de envío
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/60">
                      Nombre completo
                    </label>
                    <input
                      name="nombre"
                      type="text"
                      value={form.nombre}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#232A56]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#232A56] outline-none transition-all focus:border-[#0F93B9] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/60">
                      Correo electrónico
                    </label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#232A56]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#232A56] outline-none transition-all focus:border-[#0F93B9] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/60">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      name="telefono"
                      type="tel"
                      value={form.telefono}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#232A56]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#232A56] outline-none transition-all focus:border-[#0F93B9] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/60">
                      Dirección de entrega
                    </label>
                    <input
                      name="direccion"
                      type="text"
                      value={form.direccion}
                      placeholder="Calle, apartamento, conjunto, portería..."
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#232A56]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#232A56] outline-none transition-all focus:border-[#0F93B9] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/60">
                      Ciudad
                    </label>
                    <input
                      name="ciudad"
                      type="text"
                      value={form.ciudad}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#232A56]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#232A56] outline-none transition-all focus:border-[#0F93B9] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/60">
                      Departamento
                    </label>
                    <input
                      name="departamento"
                      type="text"
                      value={form.departamento}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#232A56]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#232A56] outline-none transition-all focus:border-[#0F93B9] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#232A56]/60">
                      Notas de entrega (opcional)
                    </label>
                    <input
                      name="notasEntrega"
                      type="text"
                      value={form.notasEntrega}
                      placeholder="Ej: Dejar en portería refrigerada, llamar al llegar"
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#232A56]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#232A56] outline-none transition-all focus:border-[#0F93B9] focus:bg-white"
                    />
                  </div>
                </div>
              </section>

              {/* Sección 2: Métodos de Pago */}
              <section className="space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#232A56]/10 md:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DD7126]/10 text-[#DD7126]">
                    <CreditCard size={19} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DD7126]">
                      Paso 2
                    </span>
                    <h2 className="text-xl font-semibold text-[#232A56]">
                      Método de pago
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label
                    className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-4 transition-all ${
                      form.metodoPago === "tarjeta"
                        ? "border-[#DD7126] bg-[#DD7126]/8 font-semibold text-[#DD7126]"
                        : "border-[#232A56]/15 text-[#232A56]/70 hover:bg-[#FAF9F6]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="metodoPago"
                      value="tarjeta"
                      checked={form.metodoPago === "tarjeta"}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <CreditCard size={22} />
                    <span className="text-xs">Tarjeta</span>
                  </label>

                  <label
                    className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-4 transition-all ${
                      form.metodoPago === "pse"
                        ? "border-[#0F93B9] bg-[#0F93B9]/10 font-semibold text-[#0F93B9]"
                        : "border-[#232A56]/15 text-[#232A56]/70 hover:bg-[#FAF9F6]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="metodoPago"
                      value="pse"
                      checked={form.metodoPago === "pse"}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <Wallet size={22} />
                    <span className="text-xs">PSE / Transferencia</span>
                  </label>

                  <label
                    className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-4 transition-all ${
                      form.metodoPago === "efectivo"
                        ? "border-[#232A56] bg-[#232A56]/8 font-semibold text-[#232A56]"
                        : "border-[#232A56]/15 text-[#232A56]/70 hover:bg-[#FAF9F6]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="metodoPago"
                      value="efectivo"
                      checked={form.metodoPago === "efectivo"}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <Truck size={22} />
                    <span className="text-xs">Contra entrega</span>
                  </label>
                </div>

                <div className="rounded-2xl bg-[#FAF9F6] p-4 ring-1 ring-[#232A56]/10">
                  {form.metodoPago === "tarjeta" && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                    >
                      <h3 className="text-sm font-semibold text-[#232A56]">
                        Datos de tu tarjeta
                      </h3>
                      <div>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#232A56]/55">
                          Número de tarjeta
                        </label>
                        <input
                          type="text"
                          name="numero"
                          value={formattedCardNumber}
                          onChange={handleTarjetaChange}
                          placeholder="4557 •••• •••• ••••"
                          required={form.metodoPago === "tarjeta"}
                          className="w-full rounded-xl border border-[#232A56]/15 bg-white px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-[#0F93B9]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#232A56]/55">
                            Vencimiento
                          </label>
                          <input
                            type="text"
                            name="vencimiento"
                            value={datosTarjeta.vencimiento}
                            onChange={handleTarjetaChange}
                            placeholder="MM/AA"
                            maxLength={5}
                            required={form.metodoPago === "tarjeta"}
                            className="w-full rounded-xl border border-[#232A56]/15 bg-white px-3 py-2.5 text-center text-sm tabular-nums outline-none focus:border-[#0F93B9]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#232A56]/55">
                            CVV
                          </label>
                          <input
                            type="password"
                            name="cvv"
                            value={datosTarjeta.cvv}
                            onChange={handleTarjetaChange}
                            placeholder="•••"
                            maxLength={4}
                            required={form.metodoPago === "tarjeta"}
                            className="w-full rounded-xl border border-[#232A56]/15 bg-white px-3 py-2.5 text-center text-sm tabular-nums outline-none focus:border-[#0F93B9]"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {form.metodoPago === "pse" && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2"
                    >
                      <h3 className="text-sm font-semibold text-[#232A56]">
                        Pago vía PSE
                      </h3>
                      <p className="mb-2 text-xs text-[#232A56]/60">
                        Selecciona tu entidad financiera para continuar con la
                        orden.
                      </p>
                      <select
                        value={bancoPse}
                        onChange={(e) => setBancoPse(e.target.value)}
                        className="w-full rounded-xl border border-[#232A56]/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0F93B9]"
                      >
                        <option value="">-- Elige un banco --</option>
                        <option value="bancolombia">Bancolombia</option>
                        <option value="nequi">Nequi</option>
                        <option value="daviplata">Daviplata</option>
                        <option value="bogota">Banco de Bogotá</option>
                      </select>
                    </motion.div>
                  )}

                  {form.metodoPago === "efectivo" && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-3 text-[#232A56]"
                    >
                      <CheckCircle2
                        size={20}
                        className="mt-0.5 shrink-0 text-[#0F93B9]"
                      />
                      <div>
                        <h3 className="text-sm font-semibold">
                          Pago contra entrega
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#232A56]/70">
                          Cancela al recibir tu pedido en flota refrigerada. No
                          se solicitan datos bancarios en este paso.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/70">
                  <ShieldCheck size={16} className="shrink-0" />
                  <span>
                    Tus datos de contacto y despacho se transmiten bajo
                    cifrado seguro.
                  </span>
                </div>
              </section>

              <button
                type="submit"
                disabled={loading || itemsSource.length === 0}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#DD7126] p-4 text-base font-semibold text-white shadow-lg transition-all hover:bg-[#232A56] disabled:opacity-50"
              >
                {loading
                  ? "Procesando pedido..."
                  : form.metodoPago === "efectivo"
                    ? "Confirmar y finalizar pedido"
                    : `Confirmar y pagar $${total.toLocaleString("es-CO")}`}
              </button>
            </form>
          </motion.div>

          {/* COLUMNA DERECHA: RESUMEN DE COMPRA */}
          <aside className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
            <div className="rounded-3xl bg-[#232A56] p-6 text-white shadow-xl md:p-7">
              <div className="mb-4 flex items-center gap-2 border-b border-white/10 pb-4">
                <ShoppingBag size={18} className="text-[#DD7126]" />
                <h2 className="text-base font-semibold">
                  Resumen del pedido ({itemsSource.length})
                </h2>
              </div>

              <div className="max-h-64 divide-y divide-white/10 overflow-y-auto pr-1">
                {itemsSource.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
                  >
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      className="h-14 w-14 shrink-0 rounded-xl border border-white/10 bg-white/5 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-medium text-white">
                        {item.nombre}
                      </h3>
                      <p className="text-xs text-white/55">
                        Cant: {item.cantidad}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-white">
                      $
                      {(
                        getUnitPrice(item) * Number(item.cantidad || 1)
                      ).toLocaleString("es-CO")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-sm text-white/75">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium tabular-nums text-white">
                    ${subtotal.toLocaleString("es-CO")}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Costo de envío</span>
                  <span
                    className={
                      envio === 0
                        ? "rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300"
                        : "font-medium tabular-nums text-white"
                    }
                  >
                    {envio === 0
                      ? "Gratis"
                      : `$${envio.toLocaleString("es-CO")}`}
                  </span>
                </div>

                {descuento > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-[#0F93B9]">
                    <span>
                      Cupón {cuponAplicado?.codigo ? `(${cuponAplicado.codigo})` : ""}
                    </span>
                    <span className="tabular-nums">
                      -${descuento.toLocaleString("es-CO")}
                    </span>
                  </div>
                )}

                <div className="mt-3 flex items-end justify-between border-t border-dashed border-white/15 pt-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                    Total a pagar
                  </span>
                  <span className="flex items-start text-3xl font-semibold leading-none tabular-nums text-white">
                    <span className="mr-1 mt-0.5 text-base text-[#DD7126]">
                      $
                    </span>
                    {total.toLocaleString("es-CO")}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
