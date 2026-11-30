import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

// Lee el campo `stock` del modelo Django (con respaldo por si llega con otro nombre)
const getAvailableStock = (item) => {
    const rawStock = item?.stock ?? item?.stock_disponible ?? item?.cantidad_disponible;
    if (rawStock === null || rawStock === undefined || rawStock === '') return null;
    const parsed = Number(rawStock);
    return Number.isFinite(parsed) ? parsed : null;
};

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        try {
            const savedCart = localStorage.getItem('expomarket_cart');
            return savedCart ? JSON.parse(savedCart) : [];
        } catch {
            return [];
        }
    });

    const [stockError, setStockError] = useState('');

    useEffect(() => {
        try {
            localStorage.setItem('expomarket_cart', JSON.stringify(cart));
        } catch {
            // Ignora errores de cuota o almacenamiento bloqueado
        }
    }, [cart]);

    const clearStockError = () => setStockError('');

    // Función para añadir productos validando stock
    const addToCart = (product) => {
        const productStock = getAvailableStock(product);
        const existingItem = cart.find((item) => item.id === product.id);
        const effectiveStock = productStock ?? getAvailableStock(existingItem);

        if (effectiveStock !== null && effectiveStock <= 0) {
            setStockError(`"${product.nombre || 'Este producto'}" no tiene stock disponible.`);
            return false;
        }

        if (existingItem) {
            const nextQty = existingItem.cantidad + 1;
            if (effectiveStock !== null && nextQty > effectiveStock) {
                setStockError(
                    `Solo hay ${effectiveStock} unidad(es) disponible(s) de "${existingItem.nombre || product.nombre || 'este producto'}".`
                );
                return false;
            }

            setStockError('');
            setCart((prevCart) =>
                prevCart.map((item) =>
                    item.id === product.id
                        ? {
                              ...item,
                              ...product,
                              stock: effectiveStock ?? item.stock,
                              cantidad: nextQty,
                          }
                        : item
                )
            );
            return true;
        }

        setStockError('');
        setCart((prevCart) => [
            ...prevCart,
            { ...product, stock: effectiveStock ?? product.stock, cantidad: 1 },
        ]);
        return true;
    };

    // Función para sumar o restar cantidad validando el stock máximo
    const updateQuantity = (id, amount) => {
        const targetItem = cart.find((item) => item.id === id);
        if (!targetItem) return;

        const nextQty = targetItem.cantidad + amount;

        if (nextQty < 1) {
            setStockError('');
            setCart((prevCart) =>
                prevCart.map((item) => (item.id === id ? { ...item, cantidad: 1 } : item))
            );
            return;
        }

        if (amount > 0) {
            const maxStock = getAvailableStock(targetItem);
            if (maxStock !== null && maxStock <= 0) {
                setStockError(`"${targetItem.nombre || 'Este producto'}" no tiene stock disponible.`);
                return;
            }
            if (maxStock !== null && nextQty > maxStock) {
                setStockError(
                    `Solo hay ${maxStock} unidad(es) disponible(s) de "${targetItem.nombre || 'este producto'}".`
                );
                return;
            }
        }

        setStockError('');
        setCart((prevCart) =>
            prevCart.map((item) => (item.id === id ? { ...item, cantidad: nextQty } : item))
        );
    };

    // Función para eliminar un producto o reducir su cantidad hasta desaparecer
    const removeFromCart = (id) => {
        setStockError('');
        setCart((prevCart) =>
            prevCart
                .map((item) =>
                    item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item
                )
                .filter((item) => item.cantidad > 0)
        );
    };

    // Función para vaciar el carrito completamente
    const clearCart = () => {
        setStockError('');
        setCart([]);
    };

    // Cálculo total de ítems para mostrar en la burbuja del Navbar
    const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0);

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                totalItems,
                stockError,
                clearStockError,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
