import { useMemo } from "react";

export const useSalesAnalytics = (orders, filter) => {
    const today = new Date();
    const currentDate = today.toISOString().split("T")[0];
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // 1. FILTRADO POR FECHAS EXACTO
    const filteredOrders = useMemo(() => {
        if (!orders || !Array.isArray(orders)) return [];

        return orders.filter((order) => {
            if (!order || !order.createdAt) return false;
            const date = new Date(order.createdAt);

            if (filter === "today") {
                return (order.createdAt.split("T")[0] === currentDate);
            }
            if (filter === "week") {
                const startOfWeek = new Date();
                const day = startOfWeek.getDay();
                const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
                startOfWeek.setDate(diff);
                startOfWeek.setHours(0, 0, 0, 0);

                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(startOfWeek.getDate() + 6);
                endOfWeek.setHours(23, 59, 59, 999);

                return date >= startOfWeek && date <= endOfWeek;
            }
            if (filter === "month") {
                return (date.getMonth() === currentMonth && date.getFullYear() === currentYear);
            }
            if (filter === "year") {
                return (date.getFullYear() === currentYear);
            }
            return true; // "all" muestra todo el historial
        });
    }, [orders, filter, currentDate, currentMonth, currentYear]);

    // 2. TOTAL VENTAS GLOBAL (Usa totalAmount tal cual tu SQL)
    const totalSales = useMemo(() => {
        return filteredOrders.reduce((acc, order) =>
            acc + Number(order.totalAmount || 0), 0
        );
    }, [filteredOrders]);

    // 3. TOTAL COSTOS GLOBAL (Réplica exacta de tu consulta SUM(purchase_price * quantity))
    const totalCosts = useMemo(() => {
        return filteredOrders.reduce((acc, order) => {
            const orderCost = (order.items || []).reduce((sum, item) => {
                // Sincronizado con tu consulta de MySQL exitosa
                const precioCosto = Number(item.purchasePrice || item.basePrice || 0);
                const cantidad = Number(item.quantity || 0);
                return sum + (precioCosto * cantidad);
            }, 0);
            return acc + orderCost;
        }, 0);
    }, [filteredOrders]);

    const totalProfit = totalSales - totalCosts;
    const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
    const totalOrders = filteredOrders.length;

    const totalProducts = useMemo(() => {
        return filteredOrders.reduce((acc, order) => {
            return acc + (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
        }, 0);
    }, [filteredOrders]);

    const averageSale = totalOrders > 0 ? totalSales / totalOrders : 0;

    const salesByDay = useMemo(() => {
        const grouped = {};
        filteredOrders.forEach((order) => {
            if (!order || !order.createdAt) return;
            const date = order.createdAt.split("T")[0];

            if (!grouped[date]) {
                grouped[date] = { sales: 0, costs: 0, profit: 0 };
            }
            grouped[date].sales += Number(order.totalAmount || 0);
            (order.items || []).forEach((item) => {
                const precioCosto = Number(item.purchasePrice || item.basePrice || 0);
                grouped[date].costs += (precioCosto * Number(item.quantity || 0));
            });
            grouped[date].profit = grouped[date].sales - grouped[date].costs;
        });

        return Object.entries(grouped).map(([date, values]) => ({
            date,
            ...values,
        })).sort((a, b) => a.date.localeCompare(b.date));
    }, [filteredOrders]);

    const topProducts = useMemo(() => {
        const grouped = {};
        filteredOrders.forEach((order) => {
            (order.items || []).forEach((item) => {
                const name = item.productName || "Artículo";
                if (!grouped[name]) grouped[name] = 0;
                grouped[name] += Number(item.quantity || 0);
            });
        });
        return Object.entries(grouped).map(([name, quantity]) => ({ name, quantity }))
            .sort((a, b) => b.quantity - a.quantity).slice(0, 5);
    }, [filteredOrders]);

    const profitableProducts = useMemo(() => {
        const grouped = {};
        filteredOrders.forEach((order) => {
            (order.items || []).forEach((item) => {
                const name = item.productName || "Artículo";
                const v = Number(item.finalPrice || item.salePrice || 0);
                const c = Number(item.purchasePrice || item.basePrice || 0);
                if (!grouped[name]) grouped[name] = 0;
                grouped[name] += (v - c) * Number(item.quantity || 0);
            });
        });
        return Object.entries(grouped).map(([name, profit]) => ({ name, profit }))
            .sort((a, b) => b.profit - a.profit).slice(0, 5);
    }, [filteredOrders]);

    return {
        filteredOrders, totalSales, totalCosts, totalProfit, profitMargin,
        totalOrders, totalProducts, averageSale, salesByDay, topProducts, profitableProducts
    };
};
