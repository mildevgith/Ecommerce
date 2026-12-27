// src/pages/Carrito.jsx
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Ticket,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../axios";
import { useCart } from "../context/CartContext";

const FREE_SHIPPING_THRESHOLD = 150000;
const STANDARD_SHIPPING_COST = 8000;
const WHATSAPP_NUMBER = "573174262521";

function getUnitPrice(item) {
  const regular = Number(item?.precio || 0);
  const oferta = Number(item?.precio_oferta || 0);
  if (oferta > 0 && regular > 0 && oferta < regular) {
    return oferta;
  }
  return regular;
}

export default function Carrito() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    addToCart,
    stockError,
    clearStockError,
  } = useCart();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponStatus, setCouponStatus] = useState({ type: "", text: "" });
  const [snapshotCart, setSnapshotCart] = useState(null);

  const totalUnits = useMemo(
    () => cart.reduce((acc, item) => acc + Number(item.cantidad || 1), 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (acc, item) => acc + getUnitPrice(item) * Number(item.cantidad || 1),
        0
      ),
    [cart]
  );

  const offerSavings = useMemo(
    () =>
      cart.reduce((acc, item) => {
        const regular = Number(item?.precio || 0);
        const unit = getUnitPrice(item);
        const qty = Number(item.cantidad || 1);
        return acc + (regular > unit ? (regular - unit) * qty : 0);
      }, 0),
    [cart]
  );

  const costoEnvio =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0
      ? 0
      : STANDARD_SHIPPING_COST;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const shippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const descuentoMonto = appliedCoupon ? Number(appliedCoupon.descuento || 0) : 0;
  const totalFinal = Math.max(0, subtotal + costoEnvio - descuentoMonto);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    setCouponStatus({ type: "", text: "" });

    try {
      const response = await api.post("/validar-cupon/", {
        codigo: couponCode,
        total: subtotal,
      });

      if (response.data.valido) {
        setAppliedCoupon({
          codigo: response.data.codigo,
          descuento: response.data.descuento,
        });
        setCouponStatus({ type: "success", text: response.data.mensaje });
      }
    } catch (error) {
      setAppliedCoupon(null);
      const errorMsg =
        error.response?.data?.error || "No se pudo validar el cupón.";
      setCouponStatus({ type: "error", text: errorMsg });
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponStatus({ type: "", text: "" });
  };

  const handleClearCartWithUndo = () => {
    if (cart.length === 0) return;
    setSnapshotCart(cart.map((item) => ({ ...item })));
    clearCart();
    setAppliedCoupon(null);
    setCouponStatus({ type: "", text: "" });
  };

  const handleRestoreCart = () => {
    if (!snapshotCart || snapshotCart.length === 0) return;
    snapshotCart.forEach((item) => {
      const qty = Number(item.cantidad || 1);
      for (let i = 0; i < qty; i += 1) {
        addToCart(item);
      }
    });
    setSnapshotCart(null);
  };

  const handleProceedToCheckout = () => {
    navigate("/checkout", {
      state: {
        resumenPedido: {
          items: cart,
          subtotal,
          costoEnvio,
          cupon: appliedCoupon,
          descuento: descuentoMonto,
          total: totalFinal,
        },
      },
    });
  };

  const whatsappCartSummaryUrl = useMemo(() => {
    const lines = cart.map(
      (item) =>
        `• ${item.nombre} x${item.cantidad} ($${(
          getUnitPrice(item) * item.cantidad
        ).toLocaleString("es-CO")})`
    );
    const message = [
      "¡Hola Expomarket! Quisiera cotizar este pedido:",
      ...lines,
      `Subtotal estimado: $${subtotal.toLocaleString("es-CO")}`,
    ].join("\n");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }, [cart, subtotal]);

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 pb-20 pt-24 text-[#232A56] selection:bg-[#0F93B9]/20 selection:text-[#232A56] sm:px-6 md:pb-28 md:pt-32">
      <div className="mx-auto max-w-6xl">
        {/* Encabezado editorial */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#232A56]/10 pb-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F93B9]">
              <Snowflake className="h-3.5 w-3.5 text-[#DD7126]" />
              Cadena de frío · Cali
            </span>
            <h1 className="mt-1.5 flex items-center gap-3 text-3xl font-semibold tracking-tight text-[#232A56] md:text-4xl">
              <ShoppingBag className="h-7 w-7 text-[#DD7126]" />
              Tu carrito
            </h1>
            <p className="mt-1.5 text-sm text-[#232A56]/65">
              Revisa cantidades, aplica cupones y confirma tu despacho
              refrigerado.
            </p>
          </div>

          <Link
            to="/productos"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#232A56] ring-1 ring-[#232A56]/15 transition-colors hover:border-[#0F93B9] hover:text-[#0F93B9]"
          >
            <ArrowLeft size={14} /> Seguir explorando
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl bg-white px-8 py-16 text-center shadow-sm ring-1 ring-[#232A56]/10">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF9F6] text-[#232A56]/40 ring-1 ring-[#232A56]/10">
              <ShoppingBag size={28} />
            </div>
            <h2 className="text-xl font-semibold text-[#232A56]">
              Tu carrito está vacío
            </h2>
            <p className="mt-2 text-sm text-[#232A56]/60">
              Aún no has agregado cortes o mariscos a tu pedido.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/productos"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#232A56] px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#DD7126]"
              >
                Ver catálogo
              </Link>
              {snapshotCart && snapshotCart.length > 0 && (
                <button
                  type="button"
                  onClick={handleRestoreCart}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0F93B9]/40 px-6 py-3.5 text-xs font-semibold text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                >
                  <RotateCcw size={14} /> Restaurar carrito anterior
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Columna izquierda: Productos */}
            <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#232A56]/10 lg:col-span-7 md:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-[#232A56]/10 pb-4">
                <h2 className="flex items-center gap-2.5 text-base font-semibold text-[#232A56]">
                  <span>Productos seleccionados</span>
                  <span className="rounded-full bg-[#FAF9F6] px-3 py-0.5 text-xs font-semibold tabular-nums text-[#232A56] ring-1 ring-[#232A56]/15">
                    {totalUnits}
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={handleClearCartWithUndo}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100"
                >
                  <Trash2 size={13} /> Vaciar
                </button>
              </div>

              {/* Barra de progreso envío gratis */}
              <div className="mb-6 rounded-2xl bg-[#FAF9F6] p-4 ring-1 ring-[#232A56]/10">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-medium text-[#232A56]">
                    <Truck size={15} className="text-[#0F93B9]" />
                    {remainingForFreeShipping === 0 ? (
                      <strong className="text-emerald-700">
                        ¡Desbloqueaste envío refrigerado gratis en Cali!
                      </strong>
                    ) : (
                      <>
                        Te faltan{" "}
                        <strong className="tabular-nums text-[#DD7126]">
                          ${remainingForFreeShipping.toLocaleString("es-CO")}
                        </strong>{" "}
                        para envío gratis
                      </>
                    )}
                  </span>
                  <span className="font-semibold tabular-nums text-[#232A56]/60">
                    {shippingProgress}%
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#232A56]/10">
                  <div
                    className="h-full rounded-full bg-[#0F93B9] transition-all duration-500"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              <AnimatePresence>
                {stockError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                  >
                    <div className="flex items-center gap-2">
                      <XCircle size={16} className="shrink-0 text-rose-600" />
                      <span>{stockError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={clearStockError}
                      className="shrink-0 text-rose-800 underline"
                    >
                      Cerrar
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="divide-y divide-[#232A56]/10">
                {cart.map((item) => {
                  const maxStock =
                    item?.stock !== undefined && item?.stock !== null
                      ? Number(item.stock)
                      : null;
                  const reachedMaxStock =
                    maxStock !== null && item.cantidad >= maxStock;
                  const regularPrice = Number(item?.precio || 0);
                  const unitPrice = getUnitPrice(item);
                  const hasOffer = unitPrice < regularPrice;
                  const itemSubtotal = unitPrice * Number(item.cantidad || 1);

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 py-6 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="h-24 w-24 shrink-0 rounded-2xl border border-[#232A56]/10 object-cover"
                      />

                      <div className="flex w-full flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="line-clamp-1 text-base font-semibold text-[#232A56]">
                              {item.nombre}
                            </h3>
                            <div className="mt-1 flex items-center gap-2 text-sm">
                              <span
                                className={`font-semibold tabular-nums ${
                                  hasOffer ? "text-[#DD7126]" : "text-[#232A56]"
                                }`}
                              >
                                ${unitPrice.toLocaleString("es-CO")}
                              </span>
                              {hasOffer && (
                                <span className="text-xs tabular-nums text-[#232A56]/40 line-through">
                                  ${regularPrice.toLocaleString("es-CO")}
                                </span>
                              )}
                              <span className="text-xs text-[#232A56]/50">
                                / {item.unidad || "unid"}
                              </span>
                            </div>
                            {maxStock !== null && (
                              <p className="mt-0.5 text-[11px] text-[#232A56]/50">
                                Disponible: {maxStock}{" "}
                                {maxStock === 1 ? "unidad" : "unidades"}
                              </p>
                            )}
                          </div>

                          <div className="hidden text-right sm:block">
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#232A56]/45">
                              Subtotal
                            </span>
                            <p className="text-base font-semibold tabular-nums text-[#232A56]">
                              ${itemSubtotal.toLocaleString("es-CO")}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center rounded-full bg-[#FAF9F6] p-1 ring-1 ring-[#232A56]/15">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label={`Disminuir cantidad de ${item.nombre}`}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#232A56] transition-colors hover:bg-white"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-9 text-center text-sm font-semibold tabular-nums text-[#232A56]">
                              {item.cantidad}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, 1)}
                              disabled={reachedMaxStock}
                              aria-label={`Aumentar cantidad de ${item.nombre}`}
                              title={
                                reachedMaxStock
                                  ? `Máximo disponible: ${maxStock}`
                                  : "Aumentar cantidad"
                              }
                              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                                reachedMaxStock
                                  ? "cursor-not-allowed opacity-35"
                                  : "text-[#232A56] hover:bg-white"
                              }`}
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <span className="text-xs font-semibold tabular-nums text-[#232A56] sm:hidden">
                            Total: ${itemSubtotal.toLocaleString("es-CO")}
                          </span>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Eliminar ${item.nombre}`}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF9F6] text-[#232A56]/55 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Columna derecha: Resumen sticky */}
            <aside className="rounded-3xl bg-[#232A56] p-6 text-white shadow-xl lg:sticky lg:top-28 lg:col-span-5 md:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="text-xl font-semibold">Resumen del pedido</h2>
                <Sparkles size={18} className="text-[#DD7126]" />
              </div>

              <div className="mb-6 space-y-3.5 text-sm text-white/80">
                <div className="flex justify-between">
                  <span>Subtotal productos</span>
                  <span className="font-semibold tabular-nums text-white">
                    ${subtotal.toLocaleString("es-CO")}
                  </span>
                </div>

                {offerSavings > 0 && (
                  <div className="flex justify-between text-xs text-[#0F93B9]">
                    <span>Ahorro por ofertas</span>
                    <span className="font-semibold tabular-nums">
                      -${offerSavings.toLocaleString("es-CO")}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Truck size={15} className="text-[#0F93B9]" /> Envío en Cali
                  </span>
                  <span
                    className={
                      costoEnvio === 0
                        ? "rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30"
                        : "font-semibold tabular-nums text-white"
                    }
                  >
                    {costoEnvio === 0
                      ? "¡Gratis!"
                      : `$${costoEnvio.toLocaleString("es-CO")}`}
                  </span>
                </div>

                {appliedCoupon && (
                  <div className="flex items-center justify-between rounded-2xl bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                    <span className="flex items-center gap-1.5">
                      <Ticket size={14} /> Cupón ({appliedCoupon.codigo})
                    </span>
                    <span className="tabular-nums">
                      -${descuentoMonto.toLocaleString("es-CO")}
                    </span>
                  </div>
                )}
              </div>

              {/* Cupón */}
              <div className="mb-6 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
                  Cupón de descuento
                </label>

                {!appliedCoupon ? (
                  <form onSubmit={handleApplyCoupon} className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Ticket
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45"
                        />
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) =>
                            setCouponCode(e.target.value.toUpperCase())
                          }
                          placeholder="Ej: EXPO2026"
                          disabled={couponLoading}
                          className="w-full rounded-xl bg-white/10 py-2.5 pl-10 pr-3 text-xs font-semibold uppercase tracking-wider text-white outline-none ring-1 ring-white/15 placeholder:text-white/35 focus:ring-[#0F93B9]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={couponLoading || !couponCode.trim()}
                        className="flex shrink-0 items-center justify-center rounded-xl bg-[#DD7126] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#232A56] disabled:opacity-45"
                      >
                        {couponLoading ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          "Aplicar"
                        )}
                      </button>
                    </div>

                    {couponStatus.text && (
                      <div
                        className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
                          couponStatus.type === "success"
                            ? "text-emerald-300"
                            : "text-rose-300"
                        }`}
                      >
                        {couponStatus.type === "success" ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <XCircle size={14} />
                        )}
                        <span>{couponStatus.text}</span>
                      </div>
                    )}
                  </form>
                ) : (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-500/15 px-3.5 py-2.5 ring-1 ring-emerald-400/30">
                    <span className="text-xs font-semibold text-emerald-200">
                      Cupón <strong>{appliedCoupon.codigo}</strong> aplicado
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-xs font-semibold text-rose-300 underline hover:text-white"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="mb-7 flex items-baseline justify-between border-t border-dashed border-white/15 pt-5">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
                  Total a pagar
                </span>
                <p className="text-3xl font-semibold tabular-nums text-white">
                  <span className="mr-1 text-lg text-[#DD7126]">$</span>
                  {totalFinal.toLocaleString("es-CO")}
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#DD7126] px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:bg-white hover:text-[#232A56]"
                >
                  <CreditCard size={18} /> Proceder al pago seguro
                </button>

                <a
                  href={whatsappCartSummaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#0F93B9]/50 px-6 py-3 text-xs font-semibold text-[#0F93B9] transition-colors hover:bg-[#0F93B9] hover:text-white"
                >
                  <MessageCircle size={16} /> Cotizar carrito por WhatsApp
                </a>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-white/55">
                <ShieldCheck size={14} className="text-[#0F93B9]" />
                <span>Despacho refrigerado · Grupo GRB SAS</span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
