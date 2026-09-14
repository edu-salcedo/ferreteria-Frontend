import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";

const CartContext = createContext();

const CartProvider = ({ children }) => {
    // Cargar carrito desde localStorage al iniciar
    const [cart, setCart] = useState(() => {
        const savedCart = localStorage.getItem("cart");
        return savedCart ? JSON.parse(savedCart) : [];
    });

    // Guardar carrito en localStorage cada vez que cambie
    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    const addToCart = (variant, quantity, product) => {

        setCart(prev => {

            const exists = prev.find(i => i.variantId === variant.id);

            if (exists) {
                return prev.map(i =>
                    i.variantId === variant.id
                        ? { ...i, quantity: i.quantity + quantity }
                        : i
                );
            }

            return [
                ...prev,
                {
                    variantId: variant.id,
                    productId: product.id,
                    productName: product.name,
                    measure: variant.measure,
                    salePrice: variant.salePrice,
                    purchasePrice: variant.purchasePrice,
                    quantity,
                    img: product.img,
                    stock: variant.stock
                }
            ];
        });
    };

    const removeFromCart = (variantId) => {
        const item = cart.find(p => p.variantId === variantId);
        setCart(prev => prev.filter(p => p.variantId !== variantId));
        if (item) toast.success(`${item.productName} eliminado del carrito`);
    };

    const increaseQuantity = (variantId) => {
        setCart(cart =>
            cart.map(item =>
                item.variantId === variantId
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    };

    const decreaseQuantity = (variantId) => {
        setCart(cart =>
            cart
                .map(item =>
                    item.variantId === variantId
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                )
                .filter(item => item.quantity > 0)
        );
    };

    // Dentro de tu CartContext:

    const loadBudgetToCart = (budgetItems) => {
        console.log("ARTÍCULOS QUE VIENEN DE JAVA:", budgetItems);
        const newItems = budgetItems.map(item => ({
            variantId: item.variantId || item.variant?.id || item.productVariant?.id || item.id,
            productId: item.productId,
            productName: item.productName || item.product?.name, // Adaptalo según cómo te lo mande Java
            measure: item.measure || item.variant?.measure,
            img: item.img || item.product?.img,
            purchasePrice: item.purchasePrice,
            salePrice: item.unitPrice,
            quantity: item.quantity
        }));

        setCart(newItems); // 🚀 Pisamos el carrito con la lista del presupuesto viejo
    };

    // Recuerda exportarla al final del archivo en el Value del Provider:
    // return <CartContext.Provider value={{ cart, clearCart, loadBudgetToCart, ... }}>


    const clearCart = () => {
        setCart([]);
        toast.info("Carrito vaciado");
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, increaseQuantity, decreaseQuantity, clearCart, loadBudgetToCart }}>
            {children}
        </CartContext.Provider>
    );
};

const useCart = () => useContext(CartContext);

export { CartProvider, useCart };
