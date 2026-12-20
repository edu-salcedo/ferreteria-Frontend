import { forwardRef } from "react";
import logo from "../../assets/img/logo.png";
import QRCode from "react-qr-code"; // Recuerda ejecutar: npm install react-qr-code

const FiscalInvoice = forwardRef(
    (
        {
            orderResponse,
            mode = "sale",           // Forzado a venta/factura
            paymentMethod = "efectivo"
        },
        ref
    ) => {

        const safeNumber = (value) => {
            const num = Number(value);
            return isNaN(num) ? 0 : num;
        };
        const isLargeInvoice = orderResponse?.items?.length > 10;

        const now = new Date();
        const date = orderResponse?.invoiceDate || now.toLocaleDateString("es-AR");
        const time = now.toLocaleTimeString("es-AR");
        const orderNumber = orderResponse?.nextOrderNumber || orderResponse?.id || 1;
        const totalFinal = safeNumber(orderResponse?.totalAmount);

        // Formateador regional de moneda para Argentina (coma para decimales)
        const formatPrice = (value) => {
            return value?.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0,00";
        };

        // Lógica de letras y códigos según normativas de ARCA
        const letraComprobante = orderResponse?.invoiceType === "A" ? "A" : "B";
        const codigoComprobante = orderResponse?.invoiceType === "A" ? "001" : "006"; // 001=Factura A, 006=Factura B

        // URL para el QR obligatorio que provee ARCA en el JSON de Spring Boot
        const qrUrl = orderResponse?.arcaQrUrl || "https://afip.gob.ar";

        return (
            <div
                ref={ref}
                className={`mx-auto flex flex-col font-sans text-black pt-4 bg-white
                    ${isLargeInvoice ? "w-[180mm] min-h-[290mm] text-[11px] p-4" : "w-[200mm] min-h-[148mm] text-[9px] p-6"}
                `}
            >
                {/* 1. CABECERA (EMISOR, LETRA FISCAL Y NÚMERO) */}
                <div className="flex justify-between border border-black p-2 rounded-t-md">
                    {/* Datos de tu Ferretería */}
                    <div className="w-[40%] text-left pl-2">
                        <img src={logo} className="w-36 mb-1" alt="Logo" />
                        <h2 className="font-bold text-[14px]">FERRETERÍA SANI</h2>
                        <p className="text-[11px]">9 de Julio 1615 - San Fernando</p>
                        <p className="text-[11px]">Tel: 1171124180</p>
                        <p className="text-[11px]"><strong>Condición IVA:</strong> Responsable Inscripto</p>
                    </div>

                    {/* Recuadro Central - Letra del Comprobante */}
                    <div className="text-center w-[20%] relative">
                        <div className="text-[28px] font-bold w-[50px] h-[45px] flex items-center justify-center border-2 border-black m-auto bg-white">
                            {letraComprobante}
                        </div>
                        <p className="text-[8px] uppercase mt-1 font-semibold leading-tight text-center px-1">
                            COMPROBANTE AUTORIZADO
                        </p>
                        <p className="text-[8px] text-gray-600">Cód. {codigoComprobante}</p>
                    </div>

                    {/* Datos Legales del Comprobante */}
                    <div className="text-right w-[40%] pr-2 pt-2">
                        <h1 className="font-bold text-[16px] tracking-wide">FACTURA</h1>
                        <div className="text-[11px] mt-1 space-y-0.5">
                            <p><strong>Punto de Venta:</strong> {String(orderResponse?.puntoVenta || 1).padStart(5, '0')}</p>
                            <p><strong>Comp. N°:</strong> {String(orderNumber).padStart(8, '0')}</p>
                            <p><strong>Fecha Emisión:</strong> {date}</p>
                            <p><strong>CUIT:</strong> 30-XXXXXXXX-X</p>
                            <p><strong>Ingresos Brutos:</strong> 30-XXXXXXXX-X</p>
                            <p><strong>Inicio Actividades:</strong> 01/01/2024</p>
                        </div>
                    </div>
                </div>

                {/* 2. RECEPTOR / DATOS DEL CLIENTE */}
                <div className="border-x border-b border-black p-3 bg-gray-50 grid grid-cols-2 gap-2 rounded-b-md mb-4 text-[11px]">
                    <div className="space-y-1">
                        <p><strong>Cliente:</strong> {orderResponse?.customerName || "CONSUMIDOR FINAL"}</p>
                        <p><strong>Domicilio:</strong> {orderResponse?.customerAddress || "-"}</p>
                    </div>
                    <div className="space-y-1">
                        <p><strong>DNI/CUIT:</strong> {orderResponse?.customerDni || "-"}</p>
                        <p><strong>Condición IVA:</strong> {orderResponse?.customerIvaType || "Consumidor Final"}</p>
                        <p><strong>Condición de Pago:</strong> <span className="uppercase font-semibold">{paymentMethod}</span></p>
                    </div>
                </div>
                {/* 3. TABLA DE ITEMS CON ALÍCUOTA DE IVA SI CORRESPONDE */}
                <table className="w-full border border-black text-[11px] rounded-sm overflow-hidden">
                    <thead className="bg-gray-100 border-b border-black">
                        <tr>
                            <th className="p-1.5 text-center w-[8%]">CANT</th>
                            <th className="p-1.5 text-start w-[50%]">DESCRIPCIÓN</th>
                            <th className="p-1.5 text-right w-[14%]">PRECIO UNI</th>
                            <th className="p-1.5 text-center w-[8%]">DTO%</th>
                            {orderResponse?.invoiceType === "A" && <th className="p-1.5 text-center w-[10%]">ALIC. IVA</th>}
                            <th className="p-1.5 text-right w-[14%]">TOTAL</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200">
                        {orderResponse?.items?.map((item, i) => (
                            <tr key={i} className="hover:bg-gray-50/50">
                                <td className="p-1.5 text-center font-medium">{item.quantity}</td>
                                <td className="p-1.5">
                                    <span className="font-medium text-gray-900">
                                        {item.measure?.toUpperCase() === "UNICO"
                                            ? item.productName
                                            : `${item.productName} - ${item.measure}`}
                                    </span>
                                </td>
                                <td className="p-1.5 text-right">\$ {formatPrice(item.unitPrice)}</td>
                                <td className="p-1.5 text-center text-gray-600">{item.discountApplied > 0 ? `${item.discountApplied}%` : "-"}</td>
                                {orderResponse?.invoiceType === "A" && <td className="p-1.5 text-center">{item.ivaPercentage || "21"}%</td>}
                                <td className="p-1.5 text-right font-medium">\$ {formatPrice(item.subtotal)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* 4. PIE DE FACTURA: LIQUIDACIÓN DE TOTALES Y BLOQUE CAE / QR */}
                <div className="mt-auto pt-4 border-t-2 border-black flex justify-between items-end">

                    {/* Código QR e Información de la Autorización Fiscal */}
                    <div className="w-[60%] text-left">
                        <div className="flex items-center gap-4 border border-gray-300 p-2 rounded bg-white">
                            <div className="p-1 bg-white border border-gray-200">
                                <QRCode value={qrUrl} size={65} />
                            </div>
                            <div className="text-[10px] space-y-0.5 text-gray-800">
                                <p className="text-[11px]"><strong>Comprobante Autorizado por ARCA</strong></p>
                                <p><strong>CAE N°:</strong> {orderResponse?.cae || "12345678901234"}</p>
                                <p><strong>Vto. CAE:</strong> {orderResponse?.caeVencimiento || date}</p>
                            </div>
                        </div>
                    </div>

                    {/* Desglose Económico e IVA */}
                    <div className="w-[35%] text-right pr-1 space-y-1">
                        <p className="text-[12px] text-gray-700">
                            Subtotal: \$ {orderResponse?.subTotal ? formatPrice(orderResponse.subTotal) : "0,00"}
                        </p>
                        {orderResponse?.invoiceType === "A" && (
                            <>
                                <p className="text-[11px] text-gray-600">IVA Neto 21%: \$ {formatPrice(orderResponse?.iva21Amount || 0)}</p>
                                <p className="text-[11px] text-gray-600">IVA Neto 10.5%: \$ {formatPrice(orderResponse?.iva105Amount || 0)}</p>
                            </>
                        )}
                        <p className="text-[18px] font-extrabold text-gray-900 border-t pt-1 border-gray-300">
                            TOTAL: \$ {orderResponse ? formatPrice(totalFinal) : "0,00"}
                        </p>
                    </div>
                </div>
            </div>
        );
    }
);

export default FiscalInvoice;
