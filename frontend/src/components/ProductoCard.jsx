import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function ProductoCard({ producto }) {
  const { addToCart, stockError, clearStockError } = useCart();

  const stockDisponible =
    producto?.stock !== undefined && producto?.stock !== null
      ? Number(producto.stock)
      : null;
  const sinStock = stockDisponible !== null && stockDisponible <= 0;

  const handleAdd = () => {
    addToCart(producto);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition duration-300 flex flex-col justify-between">
      <div>
        <img
          src={producto.imagen}
          alt={producto.nombre}
          className="w-full h-48 object-cover"
        />

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-semibold text-gray-800">
              {producto.nombre}
            </h2>
            {sinStock && (
              <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                Sin stock
              </span>
            )}
          </div>

          {producto.descripcion && (
            <p className="text-gray-600 text-sm mt-1 line-clamp-2">
              {producto.descripcion}
            </p>
          )}
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="mt-2 flex justify-between items-center gap-2">
          <span className="text-blue-600 font-bold text-lg">
            ${Number(producto.precio).toLocaleString()}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAdd}
              disabled={sinStock}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                sinStock
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
            >
              {sinStock ? "Agotado" : "Agregar"}
            </button>

            <Link
              to={`/producto/${producto.id}`}
              className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Ver detalle
            </Link>
          </div>
        </div>

        {/* Mensaje cuando se intenta agregar un producto sin stock o se supera el límite */}
        {stockError && stockError.includes(producto.nombre) && (
          <div className="mt-3 flex items-center justify-between rounded-lg bg-red-50 border border-red-300 px-3 py-2 text-xs text-red-700">
            <span>{stockError}</span>
            <button
              type="button"
              onClick={clearStockError}
              className="ml-2 font-semibold underline shrink-0"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
