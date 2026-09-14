import { useMemo } from "react";

export const useSalesAnalytics = (orders = [], filter) => {

    return useMemo(() => {

        if (!orders || !Array.isArray(orders) || orders.length === 0) {
            return {
                filteredOrders: [],
                totalSales: 0,
                totalCosts: 0,
                totalProfit: 0,
                profitMargin: 0,
                totalOrders: 0,
                totalProducts: 0,
                averageSale: 0,
                salesByDay: [],
                topProducts: [],
                profitableProducts: []
            };
        }

        // ============================================================
        // FECHAS
        // ============================================================

        const today = new Date();

        const currentDateStr = today.toISOString().split("T")[0];

        const currentMonth = today.getMonth();

        const currentYear = today.getFullYear();

        // ============================================================
        // SEMANA
        // ============================================================

        const startOfWeek = new Date();

        const day = startOfWeek.getDay();

        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);

        startOfWeek.setDate(diff);
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);

        endOfWeek.setDate(startOfWeek.getDate() + 6);

        endOfWeek.setHours(23, 59, 59, 999);

        // ============================================================
        // FILTRADO POR FECHA
        // ============================================================

        const filtered = orders.filter((order) => {

            if (!order || !order.createdAt) {
                return false;
            }

            if (filter === "today") {

                return (order.createdAt.split("T")[0] === currentDateStr);
            }

            const date = new Date(order.createdAt);

            if (filter === "week") {

                return (date >= startOfWeek && date <= endOfWeek);
            }

            if (filter === "month") {

                return (
                    date.getMonth() === currentMonth &&
                    date.getFullYear() === currentYear
                );

            }

            if (filter === "year") {

                return (date.getFullYear() === currentYear);
            }

            return true;
        });

        // ============================================================
        // VARIABLES
        // ============================================================

        let totalSales = 0;
        let totalCosts = 0;
        let totalProducts = 0;

        const uniqueOrderIds = new Set();

        const groupedDays = {};

        const productQuantities = {};

        const productProfits = {};

        // ============================================================
        // PROCESAMIENTO
        // ============================================================

        for (let i = 0; i < filtered.length; i++) {

            const row = filtered[i];

            const orderId = row.id;

            // --------------------------------------------------------
            // VENTA TOTAL DE LA ORDEN
            // --------------------------------------------------------

            let itemSaleAmount = 0;

            if (!uniqueOrderIds.has(orderId)) {

                uniqueOrderIds.add(orderId);

                itemSaleAmount = Number(row.totalAmount || 0);

                totalSales += itemSaleAmount;
            }

            // --------------------------------------------------------
            // FECHA
            // --------------------------------------------------------

            const dateKey = row.createdAt ? row.createdAt.split("T")[0] : "Sin fecha";

            if (!groupedDays[dateKey]) {

                groupedDays[dateKey] = { sales: 0, costs: 0, profit: 0 };
            }

            groupedDays[dateKey].sales += itemSaleAmount;

            // ========================================================
            // CASO 1
            // ORDEN COMPLETA DE /order
            // ========================================================

            const orderItems =
                row.items ||
                row.OrderItems ||
                row.products;

            if (orderItems && Array.isArray(orderItems)) {

                orderItems.forEach((item) => {

                    const qty = Number(item.quantity || item.qty || 0);

                    const pCosto = Number(item.purchasePrice || item.basePrice || item.costPrice || 0);

                    const pVenta = Number(item.finalPrice || item.salePrice || item.price || 0);

                    const itemCost = pCosto * qty;

                    totalCosts += itemCost;

                    totalProducts += qty;

                    const name = item.productName || item.product?.name || "Artículo";

                    productQuantities[name] = (productQuantities[name] || 0) + qty;

                    productProfits[name] = (productProfits[name] || 0) + ((pVenta - pCosto) * qty);

                    groupedDays[dateKey].costs += itemCost;

                });

            }

            // ========================================================
            // CASO 2
            // FILA PLANA DE /order/analytics
            // ========================================================

            else {

                const qty = (row.quantity || 0);

                const pCosto = Number(row.purchasePrice || 0);

                const pVenta = Number(row.finalPrice || 0);

                const itemCost = pCosto * qty;

                totalCosts += itemCost;

                totalProducts += qty;

                const name = row.productName || "Artículo";

                productQuantities[name] = (productQuantities[name] || 0) + qty;

                productProfits[name] = (productProfits[name] || 0) + ((pVenta - pCosto) * qty);

                groupedDays[dateKey].costs += itemCost;
            }

            // --------------------------------------------------------
            // UTILIDAD DEL DÍA
            // --------------------------------------------------------

            groupedDays[dateKey].profit = groupedDays[dateKey].sales - groupedDays[dateKey].costs;
        }

        // ============================================================
        // TOTALES
        // ============================================================

        const totalProfit = totalSales - totalCosts;

        const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

        const totalOrders = uniqueOrderIds.size;

        const averageSale = totalOrders > 0 ? totalSales / totalOrders : 0;

        // ============================================================
        // VENTAS POR DÍA
        // ============================================================

        const salesByDay =
            Object.entries(groupedDays)
                .map(([date, values]) => ({
                    date,
                    ...values
                }))
                .sort((a, b) =>
                    a.date.localeCompare(b.date)
                );

        // ============================================================
        // PRODUCTOS MÁS VENDIDOS
        // ============================================================

        const topProducts =
            Object.entries(productQuantities)
                .map(([name, quantity]) => ({
                    name,
                    quantity
                }))
                .sort((a, b) => b.quantity - a.quantity)
                .slice(0, 5);

        // ============================================================
        // PRODUCTOS MÁS RENTABLES
        // ============================================================

        const profitableProducts =
            Object.entries(productProfits)
                .map(([name, profit]) => ({
                    name,
                    profit
                }))
                .sort((a, b) => b.profit - a.profit)
                .slice(0, 5);

        // ============================================================
        // RESULTADO
        // ============================================================

        return {

            filteredOrders: filtered, totalSales, totalCosts, totalProfit, profitMargin, totalOrders,

            totalProducts, averageSale, salesByDay, topProducts, profitableProducts

        };

    }, [orders, filter]);
};