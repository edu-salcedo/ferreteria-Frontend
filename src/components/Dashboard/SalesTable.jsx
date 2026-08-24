import React, { useState } from "react";
import { formatDate } from "../../utils/date.js";
import { Pencil, Trash2, Eye } from "lucide-react";

const SalesTable = ({ orders, EditingOrder, deleteOrder }) => {
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Formateador estándar de moneda argentina sin decimales redundantes
    const formatCurrency = (value) => {
        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow">
            {/* TÍTULO INTERNO DEL HISTORIAL */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Ventas Recientes</h2>
                    <p className="text-gray-500">Historial completo y auditoría de mostrador</p>
                </div>
            </div>

            {/* CONTENEDOR PRINCIPAL DE LA TABLA */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    {/* CABECERA PRINCIPAL */}
                    <thead className="bg-gray-100 text-gray-700 font-semibold text-sm">
                        <tr>
                            <th className="p-4">ID</th>
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Total</th>
                            <th className="p-4">Productos</th>
                            <th className="p-4">Método Pago</th>
                            <th className="p-4">Comprobante Fiscal</th>
                            <th className="p-4 text-center">Acciones</th>
                        </tr>
                    </thead>

                    <tbody className="text-sm text-gray-600">
                        {orders?.map((order) => (
                            <React.Fragment key={order.id}>
                                {/* FILA PRINCIPAL INTERACTIVA */}
                                <tr
                                    className="border-b hover:bg-gray-50/80 transition cursor-pointer"
                                    onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                                >
                                    <td className="p-4 font-bold text-gray-900">#{order.id}</td>
                                    <td className="p-4">{order.createdAt ? formatDate(order.createdAt) : "-"}</td>
                                    <td className="p-4 font-bold text-slate-800">{formatCurrency(order.totalAmount)}</td>
                                    <td className="p-4 font-medium">{order.items?.length || 0} ítems</td>
                                    <td className="p-4 font-medium">{order.paymentMethod || "-"}</td>

                                    {/* COLUMNA COMPROBANTE FISCAL DINÁMICA CON CEROS ARGENTINOS (padStart) */}
                                    <td className="p-4">
                                        {(() => {
                                            const docUpper = (order.documentType || "").toUpperCase();
                                            const isInvoice = docUpper === "INVOICE";
                                            const isTicket = docUpper === "TICKET";

                                            if (isInvoice || isTicket) {
                                                const pv = String(order.posNumber || 1).padStart(5, "0");
                                                const numComprobante = String(order.invoiceNumber || order.id || 0).padStart(8, "0");
                                                const labelComprobante = isInvoice ? "Factura C" : "Ticket C";
                                                const colorBadge = isInvoice
                                                    ? "bg-green-50 text-green-700 border-green-200"
                                                    : "bg-cyan-50 text-cyan-700 border-cyan-200";

                                                return (
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded border w-fit ${colorBadge}`}>
                                                            {labelComprobante}
                                                        </span>
                                                        <span className="text-xs font-mono text-gray-600 tracking-wider">
                                                            {pv}-{numComprobante}
                                                        </span>
                                                    </div>
                                                );
                                            }

                                            if (docUpper === "DELIVERY_NOTE") {
                                                return (
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="text-[11px] font-bold px-1.5 py-0.5 rounded border bg-indigo-50 text-indigo-700 border-indigo-200 w-fit">
                                                            Remito
                                                        </span>
                                                        <span className="text-xs font-mono text-gray-400">
                                                            N° {String(order.id).padStart(8, "0")}
                                                        </span>
                                                    </div>
                                                );
                                            }

                                            if (order.orderType === "BUDGET") {
                                                return <span className="text-amber-600 font-medium italic">Presupuesto</span>;
                                            }

                                            return <span className="text-gray-400 italic">Venta Libre</span>;
                                        })()}
                                    </td>

                                    {/* BOTONES DE ACCIÓN */}
                                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-center gap-2">
                                            {/* VER DETALLE */}
                                            <button
                                                onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                                                className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-xl transition shadow-sm"
                                                title="Ver productos"
                                            >
                                                <Eye size={16} />
                                            </button>

                                            {/* EDITAR COMPROBANTE */}
                                            <button
                                                onClick={() => EditingOrder(order)}
                                                className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-xl transition shadow-sm"
                                                title="Editar registro"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            {/* ELIMINAR */}
                                            <button
                                                onClick={() => deleteOrder(order.id)}
                                                className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-xl transition shadow-sm"
                                                title="Eliminar venta"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                {/* 🔓 DETALLE EXPANDIBLE INTEGRADO Y CORREGIDO */}
                                {selectedOrder?.id === order.id && (
                                    <tr className="bg-gray-50/50">
                                        <td colSpan="7" className="p-4">
                                            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-md">
                                                {/* CABECERA DEL DESPLEGABLE */}
                                                <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex justify-between items-center">
                                                    <h3 className="font-bold text-gray-800 text-base">
                                                        Artículos Despachados — Comprobante #{order.id}
                                                    </h3>
                                                    <span className="text-xs text-gray-400 font-mono">Auditoría de Costos e Ingresos</span>
                                                </div>

                                                {/* TABLA INTERNA DE ITEMS */}
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-left text-xs">
                                                        <thead className="bg-gray-100/80 text-gray-500 font-semibold border-b border-gray-200">
                                                            <tr>
                                                                <th className="p-3">Producto / Variante</th>
                                                                <th className="p-3 text-center">Cantidad</th>
                                                                <th className="p-3 text-right">Precio Costo</th>
                                                                <th className="p-3 text-right">Precio Venta</th>
                                                                <th className="p-3 text-right">Subtotal</th>
                                                                <th className="p-3 text-right text-emerald-700">Ganancia Real</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                                                            {order.items?.map((item, idx) => {
                                                                const finalPrice = Number(item.finalPrice || item.unitPrice || 0);
                                                                const purchasePrice = Number(item.purchasePrice || item.basePrice || 0);
                                                                const quantity = Number(item.quantity || 0);

                                                                const subtotal = finalPrice * quantity;
                                                                const profit = (finalPrice - purchasePrice) * quantity;

                                                                return (
                                                                    <tr key={idx} className="hover:bg-gray-50/40">
                                                                        <td className="p-3 font-semibold text-gray-900">
                                                                            {item.productName || "Artículo de mostrador"} {item.measure && item.measure !== "UNICO" ? `(${item.measure})` : ""}
                                                                        </td>
                                                                        <td className="p-3 text-center font-bold text-gray-800">{quantity}</td>
                                                                        <td className="p-3 text-right text-red-500 font-mono">{formatCurrency(purchasePrice)}</td>
                                                                        <td className="p-3 text-right text-blue-600 font-mono">{formatCurrency(finalPrice)}</td>
                                                                        <td className="p-3 text-right font-bold text-gray-800 font-mono">{formatCurrency(subtotal)}</td>
                                                                        <td className="p-3 text-right text-emerald-600 font-bold bg-emerald-50/30 font-mono">
                                                                            {formatCurrency(profit)}
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SalesTable;
