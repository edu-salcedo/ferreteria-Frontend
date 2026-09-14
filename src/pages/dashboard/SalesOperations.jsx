import { useMemo, useState, useCallback, useEffect } from "react";
import axios from "axios";
import { Search, TrendingUp, DollarSign } from "lucide-react";

import Sidebar from "../../components/Dashboard/Sidebars";
import SalesTable from "../../components/Dashboard/SalesTable";
import OrderModal from "../../components/modal/OrderModal";
import StatsCard from "../../components/Dashboard/StatsCard";

const baseUrl = import.meta.env.VITE_API_URL;

const SalesOperations = () => {

    // =========================================================
    // ESTADOS
    // =========================================================

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [search, setSearch] = useState("");

    const [editingOrder, setEditingOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);

    // Filtro que ahora se envía al BACKEND
    const [filter, setFilter] = useState("today");

    // Filtro visual por tipo de comprobante
    const [orderTypeTab, setOrderTypeTab] = useState("ALL");

    // Productos solamente se cargan cuando realmente hacen falta
    const [products, setProducts] = useState([]);

    // =========================================================
    // CARGAR VENTAS
    // =========================================================

    const loadOrders = useCallback(async () => {

        try {

            setLoading(true);
            setError(null);

            const response = await axios.get(
                `${baseUrl}/order/list`,
                {
                    params: {
                        filter: filter
                    }
                }
            );

            const data = Array.isArray(response.data)
                ? response.data
                : [];

            setOrders(data);

        } catch (err) {

            console.error(
                "Error cargando ventas:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                "No se pudieron cargar las ventas"
            );

            setOrders([]);

        } finally {

            setLoading(false);

        }

    }, [filter]);


    // Cada vez que cambia el filtro:
    // /order/list?filter=today
    // /order/list?filter=week
    // /order/list?filter=month
    // etc.
    useEffect(() => {

        loadOrders();

    }, [loadOrders]);


    // =========================================================
    // CARGAR PRODUCTOS SOLO AL EDITAR
    // =========================================================

    const loadProducts = useCallback(async () => {

        try {

            const response = await axios.get(
                `${baseUrl}/products`
            );

            setProducts(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (err) {

            console.error(
                "Error cargando productos:",
                err.response?.data || err.message
            );

            setProducts([]);

        }

    }, []);


    // =========================================================
    // FILTRADO POR COMPROBANTE + BUSCADOR
    // =========================================================

    const ordersToShow = useMemo(() => {

        let result = Array.isArray(orders)
            ? [...orders]
            : [];


        // -----------------------------------------------------
        // FILTRO POR TIPO DE COMPROBANTE
        // -----------------------------------------------------

        if (orderTypeTab !== "ALL") {

            result = result.filter(order => {

                if (!order) return false;

                const correctType =
                    order.orderType || "SALE";

                const docUpper =
                    String(order.documentType || "").toUpperCase();


                if (orderTypeTab === "BUDGET") {

                    return correctType === "BUDGET";

                }


                if (orderTypeTab === "FACTURA_C") {

                    return (
                        correctType === "SALE" &&
                        docUpper === "INVOICE"
                    );

                }


                if (orderTypeTab === "TICKET_C") {

                    return (
                        correctType === "SALE" &&
                        docUpper === "TICKET"
                    );

                }


                if (orderTypeTab === "REMITO") {

                    return (
                        correctType === "SALE" &&
                        (
                            docUpper === "DELIVERY_NOTE" ||
                            docUpper === ""
                        )
                    );

                }


                return true;

            });

        }


        // -----------------------------------------------------
        // BUSCADOR
        // -----------------------------------------------------

        const searchValue =
            search.trim().toLowerCase();

        if (!searchValue) {

            return result;

        }


        return result.filter(order => {

            if (!order) return false;

            const id =
                String(order.id || "").toLowerCase();

            const orderNumber =
                String(order.orderNumber || "").toLowerCase();

            return (
                id.includes(searchValue) ||
                orderNumber.includes(searchValue)
            );

        });

    }, [orders, orderTypeTab, search]);


    // =========================================================
    // ESTADÍSTICAS
    // =========================================================
    //
    // IMPORTANTE:
    // Ya NO recorremos order.items.
    //
    // El backend devuelve:
    //
    // totalAmount
    // totalCost
    // itemCount
    //
    // Por eso esta parte es mucho más rápida.
    // =========================================================

    const {
        totalSales,
        totalCosts,
        totalProfit
    } = useMemo(() => {

        let sales = 0;
        let costs = 0;

        ordersToShow.forEach(order => {

            sales += Number(
                order.totalAmount || 0
            );

            costs += Number(
                order.totalCost || 0
            );

        });


        return {

            totalSales: sales,

            totalCosts: costs,

            totalProfit: sales - costs

        };

    }, [ordersToShow]);


    // =========================================================
    // FORMATO MONEDA
    // =========================================================

    const formatCurrency = useCallback((value) => {

        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
            maximumFractionDigits: 0,
        }).format(value || 0);

    }, []);


    // =========================================================
    // ELIMINAR VENTA
    // =========================================================

    const handleDelete = async (id) => {

        const confirmDelete =
            window.confirm("¿Eliminar esta venta?");

        if (!confirmDelete) return;


        try {

            await axios.delete(
                `${baseUrl}/order/${id}`
            );

            // Volvemos a consultar solamente el filtro actual
            await loadOrders();

        } catch (err) {

            console.error(
                "Error eliminando venta:",
                err.response?.data || err.message
            );

            alert(
                "No se pudo eliminar la venta."
            );

        }

    };


    // =========================================================
    // EDITAR VENTA
    // =========================================================
    //
    // La lista /order/list es liviana.
    //
    // Cuando realmente queremos editar:
    //
    // GET /order/{id}
    //
    // recién ahí traemos los items completos.
    // =========================================================

    const handleUpdate = async (order) => {

        try {

            // Cargar productos solamente ahora
            if (products.length === 0) {
                await loadProducts();
            }


            // Traer la venta completa
            const response = await axios.get(
                `${baseUrl}/order/${order.id}`
            );


            setEditingOrder(response.data);

            setShowModal(true);

        } catch (err) {

            console.error(
                "Error obteniendo venta:",
                err.response?.data || err.message
            );

            alert(
                "No se pudo cargar la venta para editar."
            );

        }

    };


    // =========================================================
    // GUARDAR CAMBIOS
    // =========================================================

    const handleSave = async (updatedOrder) => {

        if (!editingOrder) return;


        const orderRequest = {

            paymentMethod:
                updatedOrder.paymentMethod,

            discount:
                Number(updatedOrder.discount || 0),

            surcharge:
                Number(updatedOrder.surcharge || 0),

            items:
                (updatedOrder.items || []).map(item => {

                    const quantity =
                        Number(item.quantity || 0);

                    const finalPrice =
                        Number(
                            item.finalPrice ||
                            item.salePrice ||
                            item.price ||
                            0
                        );

                    const basePrice =
                        Number(
                            item.basePrice ||
                            item.purchasePrice ||
                            0
                        );


                    return {

                        id:
                            item.id || null,

                        variantId:
                            item.variantId ||
                            item.variant?.id ||
                            item.id,

                        quantity,

                        basePrice,

                        finalPrice

                    };

                })

        };


        try {

            await axios.put(
                `${baseUrl}/order/${editingOrder.id}`,
                orderRequest
            );


            alert(
                "Venta actualizada con éxito"
            );


            setEditingOrder(null);
            setShowModal(false);


            // Actualizamos la lista sin recargar toda la página
            await loadOrders();


        } catch (err) {

            console.error(
                "El backend rechazó la solicitud:",
                err.response?.data ||
                err.message
            );

            alert(
                "Error del servidor al guardar. Revisa la consola del backend."
            );

        }

    };


    // =========================================================
    // CERRAR MODAL
    // =========================================================

    const handleCloseModal = () => {

        setShowModal(false);
        setEditingOrder(null);

    };


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (
            <div className="p-10 text-xl font-semibold text-gray-600">
                Cargando ventas...
            </div>
        );

    }


    // =========================================================
    // ERROR
    // =========================================================

    if (error) {

        return (
            <div className="p-10 text-red-500 font-medium">
                {error}
            </div>
        );

    }


    // =========================================================
    // VISTA
    // =========================================================

    return (

        <div className="flex min-h-screen bg-gray-100">

            {/* =================================================
                MODAL DE EDICIÓN
            ================================================= */}

            {editingOrder && (

                <OrderModal

                    order={editingOrder}

                    show={showModal}

                    products={products}

                    onHide={handleCloseModal}

                    onSave={handleSave}

                />

            )}


            <Sidebar />


            <main className="flex-1 p-8 space-y-8">


                {/* =================================================
                    CABECERA
                ================================================= */}

                <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white rounded-2xl px-6 py-5 shadow-sm">

                    <div>

                        <h1 className="text-3xl font-bold text-gray-800">
                            Historial de Ventas
                        </h1>

                        <p className="text-gray-500 mt-1 text-sm">
                            Gestión integral y auditoría por tipo de comprobante
                        </p>

                    </div>


                    <div className="flex flex-wrap gap-3 w-full md:w-auto">


                        {/* =================================================
                            BUSCADOR
                        ================================================= */}

                        <div className="relative flex-1 md:w-[280px]">

                            <Search
                                className="absolute left-3 top-2.5 text-gray-400"
                                size={16}
                            />

                            <input
                                type="text"
                                placeholder="Buscar por ID..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                        </div>


                        {/* =================================================
                            FILTRO TEMPORAL
                        ================================================= */}

                        <div>

                            <select
                                value={filter}
                                onChange={(e) =>
                                    setFilter(e.target.value)
                                }
                                className="border border-gray-200 rounded-xl px-4 py-2 bg-white text-sm text-gray-700 font-medium shadow-sm focus:outline-none"
                            >

                                <option value="today">
                                    Hoy
                                </option>

                                <option value="week">
                                    Esta Semana
                                </option>

                                <option value="month">
                                    Este Mes
                                </option>

                                <option value="year">
                                    Este Año
                                </option>

                                <option value="all">
                                    Todo el Historial
                                </option>

                            </select>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    TARJETAS
                ================================================= */}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <StatsCard
                        title="Ventas Filtradas"
                        value={formatCurrency(totalSales)}
                        icon={
                            <TrendingUp className="text-blue-500" />
                        }
                    />

                    <StatsCard
                        title="Costo Mercadería"
                        value={formatCurrency(totalCosts)}
                        icon={
                            <DollarSign className="text-red-500" />
                        }
                    />

                    <StatsCard
                        title="Utilidad Estimada"
                        value={formatCurrency(totalProfit)}
                        icon={
                            <DollarSign className="text-emerald-500" />
                        }
                    />

                </div>


                {/* =================================================
                    TABLA + PESTAÑAS
                ================================================= */}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-6 space-y-4">


                    {/* =================================================
                        PESTAÑAS
                    ================================================= */}

                    <div className="flex flex-wrap border-b border-gray-200 gap-2 pb-2">

                        {[
                            "ALL",
                            "BUDGET",
                            "FACTURA_C",
                            "TICKET_C",
                            "REMITO"
                        ].map((tab) => (

                            <button
                                key={tab}
                                onClick={() =>
                                    setOrderTypeTab(tab)
                                }
                                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${orderTypeTab === tab
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                                    }`}
                            >

                                {tab === "ALL" &&
                                    "Todos Comprobantes"}

                                {tab === "BUDGET" &&
                                    "Presupuestos"}

                                {tab === "FACTURA_C" &&
                                    "Facturas C"}

                                {tab === "TICKET_C" &&
                                    "Tickets"}

                                {tab === "REMITO" &&
                                    "Remitos"}

                            </button>

                        ))}

                    </div>


                    {/* =================================================
                        TABLA
                    ================================================= */}

                    <SalesTable

                        orders={ordersToShow}

                        onEdit={handleUpdate}

                        onDelete={handleDelete}

                    />

                </div>

            </main>

        </div>

    );

};

export default SalesOperations;
