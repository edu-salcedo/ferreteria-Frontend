
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
const baseUrl = import.meta.env.VITE_API_URL;
const Cart = () => {

    const { cart, removeFromCart, clearCart, increaseQuantity, decreaseQuantity } = useCart();
    console.log("¿Qué tiene el carrito adentro de la pantalla Cart.jsx?", cart);
    // 2. Calculamos el total aplicando el 40% a cada item
    const total = cart.reduce(
        (acc, item) =>
            acc + (Number(item.salePrice) || 0) * (Number(item.quantity) || 0),

        0
    );
    const subtotal = cart.reduce(
        (acc, item) =>
            acc + (Number(item.purchasePrice) || 0) * (Number(item.quantity) || 0),
        0
    );

    if (cart.length === 0) {
        return (
            <div className="text-center mt-16">
                <h2 className="text-2xl font-semibold mb-4">Tu carrito está vacío</h2>
                <Link to="/" className="text-orange-500 hover:underline">Volver a productos</Link>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto mt-10 px-4">
            <h1 className="text-3xl font-semibold mb-6">Carrito de compras</h1>

            <div className="space-y-4">
                {cart.map(item => (
                    <div key={item.variantId} className="flex items-center gap-4 border rounded-lg p-4">
                        <img
                            src={baseUrl + item.img}
                            alt={item.productName}
                            className="w-20 h-20 object-contain"
                        />

                        <div className="flex-1">
                            <h3 className="font-semibold">
                                {item.measure?.toUpperCase() === "UNICO"
                                    ? item.productName
                                    : `${item.productName} - ${item.measure}`
                                }
                            </h3>
                            {/* Mostramos el precio unitario con el 40% ya sumado */}
                            <p className="text-sm text-gray-400">
                                Costo base: ${Math.round(item.purchasePrice)} | Precio venta: ${Math.round(item.salePrice)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">
                                Precio unitario: ${Math.round(item.salePrice)}
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex items-center gap-2">
                                <button onClick={() => decreaseQuantity(item.variantId)} className=" bg-gray-400 px-2 rounded">-</button>
                                <span>{item.quantity}</span>
                                <button onClick={() => increaseQuantity(item.variantId)} className="bg-gray-400 px-2 rounded">+</button>
                            </div>
                        </div>

                        {/* Subtotal del item con ganancia */}
                        <p className="font-semibold w-24 text-right">
                            {Math.round((Number(item.salePrice) || 0) * (Number(item.quantity) || 0))}
                        </p>

                        <button
                            onClick={() => removeFromCart(item.variantId)}
                            className="text-red-500 hover:underline ml-4"
                        >
                            Eliminar
                        </button>
                    </div>
                ))}
            </div>

            <div className="flex gap-4 mt-8 items-center justify-around border-t pt-6">
                <button onClick={clearCart} className="bg-red-500 text-white px-4 py-2 rounded-lg">
                    Vaciar carrito
                </button>

                <div className="text-right">
                    <p className="text-sm text-gray-500">Subtotal compra: ${Math.round(subtotal)}</p>
                    <p className="text-2xl font-bold text-gray-800">
                        Total Final: ${Math.round(total)}
                    </p>
                </div>
                <Link to="/checkout" className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600">
                    Comprar
                </Link>
            </div>
        </div>
    );
};

export default Cart;