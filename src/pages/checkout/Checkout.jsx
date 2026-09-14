import { useCart } from "../../context/CartContext";
import { useState, useRef } from "react";
import { useReactToPrint } from "react-to-print";

import { toast } from "react-toastify";
import axios from "axios";
import Modal from "../../components/modal/ConfirmModal";
import InvoiceA4 from "../../components/invoice/InvoiceA4";

const baseUrl = import.meta.env.VITE_API_URL;
const Checkout = () => {
    const [isBudget, setIsBudget] = useState(false);
    const { cart, clearCart } = useCart();
    const [showModal, setShowModal] = useState(false);
    const [orderResponse, setOrderResponse] = useState(null);
    const [loading, setLoading] = useState(false);
    const [discount, setDiscount] = useState(0);
    const [isInvoice, setIsInvoice] = useState(false);
    const [mode, setMode] = useState("budget"); // EFECTIVO | TARJETA 
    const [paymentMethod, setPaymentMethod] = useState(""); // EFECTIVO | TARJETA
    const printRef = useRef(null);
    const [documentTypeSelected, setDocumentTypeSelected] = useState("DELIVERY_NOTE");
    const [pendingActionType, setPendingActionType] = useState("sale");

    const totalAmount = cart.reduce( (sum, item) => sum + item.salePrice * item.quantity, 0);

    const surCharge = paymentMethod === "TARJETA" ? 10 : 0; // 10% por ejemplo
    const surChargeAmount = totalAmount * (surCharge / 100);
    const totalWithAdd = totalAmount + surChargeAmount;
    const totalWithDiscount = totalWithAdd * (1 - discount / 100);
    const rawNumber = orderResponse?.nextOrderNumber || orderResponse?.id || 1;
    const formattedNumber = rawNumber.toString().padStart(6, "0");
    const prefix = mode === "sale" ? "Venta" : "Presupuesto";
    const pdfFileName = `${prefix}_${formattedNumber}`;
    // 🚀 AGREGÁ ESTA LÍNEA ARRIBA JUNTO A TUS OTROS COMPONENTES useState:
    const [editingBudgetId, setEditingBudgetId] = useState(() => {
        const savedId = sessionStorage.getItem("editing_budget_id");
        return savedId ? Number(savedId) : null;
    });

    const handleAction = async (type) => {
        if (cart.length === 0) {
            toast.error("El carrito está vacío");
            return;
        }
        if (!paymentMethod) {
            toast.error("Selecciona un método de pago");
            return;
        }

        // 🚀 NORMALIZACIÓN: Forzamos mayúsculas para evitar choques entre "budget" y "BUDGET"
        const isBudgetType = type.toUpperCase() === "BUDGET";
        const totalItemsCount = cart.length; // Cuenta cuántos renglones de productos hay

        // El presupuesto grande se guarda en BD solo si supera los 5 renglones o si ya es una edición
        const shouldSaveBudget = isBudgetType && (totalItemsCount > 5 || editingBudgetId !== null);

        setMode(isBudgetType ? "budget" : "sale");
        setLoading(true);

        try {
            const payload = {
                paymentMethod,
                discount,
                surcharge: surCharge,
                totalAmount: totalWithDiscount,
                invoice: isInvoice,
                // Protegemos el Enum mandando NONE si el estado visual del frente quedó en BUDGET
                documentType: documentTypeSelected === "BUDGET" ? "NONE" : documentTypeSelected,
                // Le avisamos a Spring Boot qué tipo de orden es
                orderType: isBudgetType ? "BUDGET" : "SALE",
                items: cart.map(item => ({
                    productId: item.productId,
                    variantId: item.variantId,
                    quantity: item.quantity
                }))
            };

            let res;
            let lastOrderId = 0;

            if (isBudgetType) {
                // 📋 CASO: EL VENDEDOR ELIGIÓ PRESUPUESTO
                if (shouldSaveBudget) {
                    // 👉 PRESUPUESTO GRANDE O EDICIÓN: Se va a guardar en la base de datos real
                    if (editingBudgetId) {
                        // 🔄 Si ya existía en la base de datos, lo sobreescribimos con PUT
                        res = await axios.put(`${baseUrl}/order/${editingBudgetId}`, payload);
                        toast.success("Presupuesto antiguo actualizado en la base de datos");
                    } else {
                        // 🆕 Si es una cotización grande nueva, hacemos un POST al endpoint común
                        res = await axios.post(`${baseUrl}/order`, payload);
                        toast.success(`Presupuesto grande guardado en la BD (${totalItemsCount} art.)`);
                    }
                    clearCart();
                    sessionStorage.removeItem("editing_budget_id");
                    setEditingBudgetId(null); // Apagamos el motor de edición
                } else {
                    // 👉 PRESUPUESTO RÁPIDO (<= 5 ítems): Solo preview para imprimir en papel, NO toca la BD
                    try {
                        const lastRes = await axios.get(`${baseUrl}/order/last-id`);
                        lastOrderId = Number(lastRes.data?.lastId) || 0;
                    } catch (err) {
                        console.error("Error al leer el last-id", err);
                    }
                    res = await axios.post(`${baseUrl}/order/preview`, payload);
                    toast.info(`Presupuesto rápido generado para imprimir (${totalItemsCount} art.)`);
                }
            } else {
                // 💰 CASO: EL VENDEDOR ELIGIÓ VENTA REAL (SIEMPRE VA A LA BD)
                if (editingBudgetId) {
                    // 🔄 Si venías de recuperar un presupuesto grande viejo, lo convertimos en venta pisando la fila vieja
                    res = await axios.post(`${baseUrl}/order`, payload);
                    toast.success("¡Presupuesto convertido en venta exitosamente!");
                    sessionStorage.removeItem("editing_budget_id");
                    setEditingBudgetId(null);
                } else {
                    // 🆕 Venta directa común de mostrador
                    res = await axios.post(`${baseUrl}/order`, payload);
                    toast.success("Compra realizada con éxito");
                }
                clearCart();
            }

            // Guardamos la respuesta del servidor (sea id de venta o número calculado) para el PDF
            setOrderResponse({
                ...res.data,
                nextOrderNumber: res.data?.orderNumber || res.data?.id || (lastOrderId + 1)
            });

        } catch (err) {
            console.error(err);
            if (err.response) {
                toast.error(`Error del servidor: ${err.response.data?.message || err.response.statusText}`);
            } else if (err.request) {
                toast.error("No se pudo conectar con el servidor");
            } else {
                toast.error("Error al procesar la acción");
            }
        } finally {
            setLoading(false);
        }
    };


    const handlePaymentMethodChange = (e) => {
        const selectedMethod = e.target.value;
        setPaymentMethod(selectedMethod);

        // Si es TRANSFERENCIA, TARJETA o DEBITO, activa el checkbox automáticamente
        if (selectedMethod === "TRANSFERENCIA" || selectedMethod === "TARJETA" || selectedMethod === "DEBITO") {
            setIsInvoice(true);
        } else {
            setIsInvoice(false); // Opcional: desmarcar si vuelve a Efectivo o vacío
        }
    };

    const handlePrint = useReactToPrint({ contentRef: printRef, documentTitle: pdfFileName });

    return (
        <div className="max-w-4xl mx-auto mt-10 px-4">
            <div className="flex justify-center gap-6 mb-6">
                <h1 className="text-3xl font-bold mb-6">Checkout</h1>
            </div>
            {cart.length === 0 && !orderResponse && <p>Tu carrito está vacío</p>}

            {cart.length > 0 && (
                <div className="bg-white shadow-md rounded-lg p-6 mb-6">
                    <ul className="mb-4 divide-y">
                        {cart.map(item => (
                            <li key={item.variantId} className="py-2 flex justify-between">
                                <div className="flex gap-4 items-center">
                                    <p>{item.quantity} x </p>
                                    <h3 className="font-semibold">
                                        {item.measure?.toUpperCase() === "UNICO"
                                            ? item.productName
                                            : `${item.productName} - ${item.measure}`
                                        }
                                    </h3>
                                </div>
                                <span className="font-mono">
                                    ${Math.floor(item.quantity * item.salePrice)}
                                </span>
                            </li>
                        ))}
                    </ul>

                    {/* Controles */}
                    {/* Controls Row */}
                    <div className="flex flex-col md:flex-row gap-6 mb-6 items-center justify-between bg-gray-50 p-5 rounded-2xl border border-gray-100">
                        {/* Metrics Framework */}
                        <div className="flex flex-col gap-1.5 w-full md:w-1/2">
                            <div className="space-y-1 text-sm font-medium text-gray-600">
                                <p>Total lista: <span className="font-mono font-bold text-gray-800">${Math.floor(totalAmount)}</span></p>
                                {surCharge > 0 && (
                                    <p>Recargo ({surCharge}%): <span className="font-mono font-bold text-red-500">${Math.floor(surChargeAmount)}</span></p>
                                )}
                                {discount > 0 && (
                                    <p>Descuento ({discount}%): <span className="font-mono font-bold text-green-600">-${Math.floor(totalWithAdd * (discount / 100))}</span></p>
                                )}
                                <p className="text-base text-gray-900 pt-1 border-t border-gray-200">Total final: <span className="font-mono font-extrabold text-lg text-slate-900">${Math.floor(totalWithDiscount)}</span></p>
                            </div>
                            {/*boton para descuento y seleccionar metodo de pago */}
                            <div className="mb-4 flex items-center gap-4 bg-gray-100 p-3 rounded-xl w-fit">
                                <span className="text-sm font-semibold text-gray-700">Aplicar Descuento:</span>
                                <button onClick={() => setDiscount(prev => Math.max(0, prev - 1))} className="bg-gray-300 px-2 rounded font-bold">-</button>
                                <span className="font-mono font-bold text-sm">{discount}%</span>
                                <button onClick={() => setDiscount(prev => Math.min(100, prev + 1))} className="bg-gray-300 px-2 rounded font-bold">+</button>
                                <div className="mb-6">
                                    <label className="block font-semibold text-sm text-gray-700 mb-2">Método de Pago</label>
                                    <select
                                        value={paymentMethod}
                                        onChange={handlePaymentMethodChange}
                                        className="border p-2.5 rounded-xl w-full bg-white text-sm shadow-sm"
                                    >
                                        <option value="">Selecciona un método</option>
                                        <option value="TARJETA">Tarjeta (10% Recargo)</option>
                                        <option value="EFECTIVO">Efectivo</option>
                                        <option value="TRANSFERENCIA">Transferencia</option>
                                        <option value="DEBITO">Débito</option>
                                        <option value="CREDITO">Crédito</option>
                                    </select>
                                </div>
                            </div>

                        </div>

                        {/* Interactive Segmented Buttons for Comprobantes */}
                        <div className="flex flex-col gap-2 p-3 bg-white rounded-xl border border-gray-200 w-full md:w-1/2 shadow-sm">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Comprobante Fiscal (Ventas)</span>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => { setIsInvoice(false); setDocumentTypeSelected("TICKET"); }}
                                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${documentTypeSelected === "TICKET"
                                        ? "bg-cyan-600 border-cyan-600 text-white shadow-sm"
                                        : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    🎟️ Ticket C
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setIsInvoice(true); setDocumentTypeSelected("INVOICE"); }}
                                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${documentTypeSelected === "INVOICE"
                                        ? "bg-green-600 border-green-600 text-white shadow-sm"
                                        : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    🧾 Factura C
                                </button>

                                <button
                                    type="button"
                                    onClick={() => { setIsInvoice(true); setDocumentTypeSelected("DELIVERY_NOTE"); }}
                                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${documentTypeSelected === "DELIVERY_NOTE"
                                        ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                                        : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    🚚 VENTA
                                </button>

                                <button
                                    type="button"
                                    // 🌟 FIX: setDocumentTypeSelected now sets BUDGET natively
                                    onClick={() => { setIsInvoice(false); setDocumentTypeSelected("BUDGET"); setIsBudget(prev => !prev) }}
                                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${documentTypeSelected === "BUDGET"
                                        ? "bg-orange-600 border-orange-600 text-white shadow-sm"
                                        : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    📝 Presupuesto
                                </button>
                            </div>
                        </div>
                    </div>

                    {/*boton generar presupuesto */}
                    <div className="flex gap-4 items-center justify-around">
                        <button
                            onClick={() => handleAction("budget")}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-sm"
                        >
                            Generar Presupuesto
                        </button>
                        {/*boton generar confirmar compra */}
                        {/* 🚀 SOLUCIÓN: Un solo botón que se adapta automáticamente al mostrador */}
                        <div className="flex items-center">
                            <button
                                onClick={() => {
                                    // 1. Averiguamos si el usuario seleccionó presupuesto en la pantalla
                                    const isBudgetMode = documentTypeSelected === "BUDGET";

                                    // 2. Guardamos la acción en el recuerdo intermedio antes de abrir el modal
                                    setPendingActionType(isBudgetMode ? "budget" : "sale");

                                    // 3. Abrimos el cartel de confirmación
                                    setShowModal(true);
                                }}
                                disabled={loading || !paymentMethod}
                                className={`px-6 py-3 rounded-lg font-semibold text-white transition
            ${loading || !paymentMethod
                                        ? "bg-gray-400 cursor-not-allowed" // Deshabilitado si no hay método de pago
                                        : documentTypeSelected === "BUDGET"
                                            ? "bg-orange-500 hover:bg-orange-600" // Naranja si es presupuesto
                                            : "bg-green-500 hover:bg-green-600"  // Verde si es una venta real
                                    }
        `}
                            >
                                {loading
                                    ? "Procesando..."
                                    : documentTypeSelected === "BUDGET"
                                        ? "Confirmar Presupuesto"
                                        : "Confirmar Compra"
                                }
                            </button>
                        </div>

                    </div>

                    {orderResponse && (
                        <div className="bg-white shadow-md rounded-lg p-6 text-center mt-6 border border-gray-100">
                            <h2 className="text-xl font-bold mb-4 text-blue-600">Comprobante Emitido con Éxito</h2>
                            <button
                                onClick={handlePrint}
                                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded transition inline-flex items-center gap-2 shadow"
                            >
                                🖨️ Imprimir Factura / Ticket
                            </button>
                            <div className="hidden">
                                <InvoiceA4
                                    ref={printRef}
                                    orderResponse={orderResponse}
                                    discount={discount}
                                    paymentMethod={paymentMethod.toLocaleLowerCase()}
                                    mode={mode}
                                    isBudget={isBudget}
                                />
                            </div>
                        </div>

                    )}

                </div>

            )}
            {orderResponse && (
                <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
                    <InvoiceA4
                        ref={printRef}
                        orderResponse={orderResponse}
                        discount={discount}
                        paymentMethod={paymentMethod.toLocaleLowerCase()}
                        mode={mode}
                        isBudget={isBudget}
                    />
                </div>
            )}

            <Modal
                isOpen={showModal}
                title="Confirmar venta"
                message="¿Desea registrar esta venta?"
                confirmText="Sí, vender"
                cancelText="Cancelar"
                onCancel={() => setShowModal(false)}
                onConfirm={() => { setShowModal(false); handleAction(pendingActionType); }}
            />
        </div>
    );
};

export default Checkout;
