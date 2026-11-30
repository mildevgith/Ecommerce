import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

// Helper para obtener el stock disponible sin romper si el campo viene vacío o con otro nombre
const getAvailableStock = (item) => {
    const rawStock = item?.stock ?? item?.stock_disponible ?? item?.cantidad_disponible;
    const parsed = Number(rawStock);
    return Number.isFinite(parsed) ? parsed : null; // null si el producto no envía campo de stock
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
        localStorage.setItem('expomarket_cart', JSON.stringify(cart));
    }, [cart]);

    const clearStockError = () => setStockError('');

    // Función para añadir productos validando stock
    const addToCart = (product) => {
        const maxStock = getAvailableStock(product);

        if (maxStock !== null && maxStock <= 0) {
            setStockError(`"${product.nombre || 'Este producto'}" no tiene stock disponible.`);
            return false;
        }

        let added = false;

        setCart((prevCart) => {
            const existingItem = prevCart.find((item) => item.id === product.id);
            const itemStock = maxStock ?? getAvailableStock(existingItem);

            if (existingItem) {
                const nextQty = existingItem.cantidad + 1;
                if (itemStock !== null && nextQty > itemStock) {
                    setStockError(`Solo hay ${itemStock} unidad(es) disponible(s) de "${existingItem.nombre || product.nombre || 'este producto'}".`);
                    return prevCart;
                }
                setStockError('');
                added = true;
                return prevCart.map((item) =>
                    item.id === product.id
                        ? { ...item, cantidad: nextQty, stock: itemStock ?? item.stock }
                        : item
                );
            }

            setStockError('');
            added = true;
            return [...prevCart, { ...product, cantidad: 1 }];
        });

        return added;
    };

    // Función para sumar o restar cantidad validando el stock máximo
    const updateQuantity = (id, amount) => {
        setCart((prevCart) =>
            prevCart.map((item) => {
                if (item.id !== id) return item;

                const nextQty = item.cantidad + amount;

                // Si intenta restar por debajo de 1, lo mantiene en 1 (o usa removeFromCart para eliminar)
                if (nextQty < 1) {
                    return { ...item, cantidad: 1 };
                }

                // Si intenta aumentar, valida contra el stock disponible
                if (amount > 0) {
                    const maxStock = getAvailableStock(item);
                    if (maxStock !== null && maxStock <= 0) {
                        setStockError(`"${item.nombre || 'Este producto'}" no tiene stock disponible.`);
                        return item;
                    }
                    if (maxStock !== null && nextQty > maxStock) {
                        setStockError(`Solo hay ${maxStock} unidad(es) disponible(s) de "${item.nombre || 'este producto'}".`);
                        return item;
                    }
                }

                setStockError('');
                return { ...item, cantidad: nextQty };
            })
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
