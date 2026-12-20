import { useMemo } from "react";

const toValidDate = (value) => {
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const toLocalDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const useSalesAnalytics = (orders = [], filter = "all") => {
    return useMemo(() => {
        const emptyResult = {
            filteredOrders: [],
            totalSales: 0,
            totalCosts: 0,
            totalProfit: 0,
            profitMargin: 0,
            totalOrders: 0,
            totalProducts: 0,
            averageSale: 0,
            salesByDay: [],
            cashFlowByMonth: [],
            topProducts: [],
            profitableProducts: [],
        };

        if (!Array.isArray(orders) || orders.length === 0) {
            return emptyResult;
        }

        const now = new Date();
        const currentDateStr = toLocalDateKey(now);
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const startOfWeek = new Date(now);
        const weekDay = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - weekDay + (weekDay === 0 ? -6 : 1);
        startOfWeek.setDate(diff);
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        const filtered = orders.filter((order) => {
            if (!order) return false;
            const date = toValidDate(order.createdAt || order.created_at || order.date);
            if (!date) return false;

            if (filter === "today") return toLocalDateKey(date) === currentDateStr;
            if (filter === "week") return date >= startOfWeek && date <= endOfWeek;
            if (filter === "month") {
                return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
            }
            if (filter === "year") return date.getFullYear() === currentYear;
            return true;
        });

        let totalSales = 0;
        let totalCosts = 0;
        let totalProducts = 0;

        const uniqueOrderIds = new Set();
        const groupedDays = {};
        const groupedMonths = {};
        const productQuantities = {};
        const productProfits = {};

        for (let i = 0; i < filtered.length; i++) {
            const row = filtered[i];
            if (!row) continue;

            const parsedDate = toValidDate(row.createdAt || row.created_at || row.date);
            const dateKey = parsedDate ? toLocalDateKey(parsedDate) : "Sin fecha";
            const monthKey = parsedDate ? dateKey.slice(0, 7) : "Sin fecha";

            const orderId = row.id ?? `row-${i}`;
            let itemSaleAmount = 0;

            if (!uniqueOrderIds.has(orderId)) {
                uniqueOrderIds.add(orderId);
                const amount = Number(row.totalAmount);
                itemSaleAmount = Number.isFinite(amount) ? amount : 0;
                totalSales += itemSaleAmount;
            }

            if (!groupedDays[dateKey]) {
                groupedDays[dateKey] = { sales: 0, costs: 0, profit: 0 };
            }
            groupedDays[dateKey].sales += itemSaleAmount;

            if (!groupedMonths[monthKey]) {
                groupedMonths[monthKey] = {
                    month: monthKey,
                    inflow: 0,
                    outflow: 0,
                    netFlow: 0,
                };
            }
            groupedMonths[monthKey].inflow += itemSaleAmount;

            let rowCost = 0;
            const rawItems = row.items ?? row.OrderItems ?? row.products;
            const orderItems = Array.isArray(rawItems) ? rawItems : null;

            if (orderItems) {
                for (let j = 0; j < orderItems.length; j++) {
                    const item = orderItems[j];
                    if (!item) continue;

                    const qty = Number(item.quantity ?? item.qty ?? 0) || 0;
                    const pCosto = Number(item.purchasePrice ?? item.basePrice ?? item.costPrice ?? 0) || 0;
                    const pVenta = Number(item.finalPrice ?? item.salePrice ?? item.price ?? 0) || 0;
                    const itemCost = qty * pCosto;

                    totalCosts += itemCost;
                    rowCost += itemCost;
                    totalProducts += qty;

                    const name = item.productName || item.product?.name || "Artículo";
                    productQuantities[name] = (productQuantities[name] || 0) + qty;
                    productProfits[name] = (productProfits[name] || 0) + (pVenta - pCosto) * qty;
                    groupedDays[dateKey].costs += itemCost;
                }
            } else {
                const qty = Number(row.quantity ?? 0) || 0;
                const pCosto = Number(row.purchasePrice ?? 0) || 0;
                const pVenta = Number(row.finalPrice ?? 0) || 0;
                const itemCost = qty * pCosto;

                totalCosts += itemCost;
                rowCost += itemCost;
                totalProducts += qty;

                const name = row.productName || "Artículo";
                productQuantities[name] = (productQuantities[name] || 0) + qty;
                productProfits[name] = (productProfits[name] || 0) + (pVenta - pCosto) * qty;
                groupedDays[dateKey].costs += itemCost;
            }

            groupedDays[dateKey].profit = groupedDays[dateKey].sales - groupedDays[dateKey].costs;
            groupedMonths[monthKey].outflow += rowCost;
            groupedMonths[monthKey].netFlow =
                groupedMonths[monthKey].inflow - groupedMonths[monthKey].outflow;
        }

        const totalProfit = totalSales - totalCosts;
        const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
        const totalOrders = uniqueOrderIds.size;
        const averageSale = totalOrders > 0 ? totalSales / totalOrders : 0;

        const salesByDay = Object.entries(groupedDays)
            .map(([date, values]) => ({ date, ...values }))
            .sort((a, b) => a.date.localeCompare(b.date));

        const cashFlowByMonth = Object.values(groupedMonths)
            .sort((a, b) => a.month.localeCompare(b.month));

        const topProducts = Object.entries(productQuantities)
            .map(([name, quantity]) => ({ name, quantity }))
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);

        const profitableProducts = Object.entries(productProfits)
            .map(([name, profit]) => ({ name, profit }))
            .sort((a, b) => b.profit - a.profit)
            .slice(0, 5);

        return {
            filteredOrders: filtered,
            totalSales,
            totalCosts,
            totalProfit,
            profitMargin,
            totalOrders,
            totalProducts,
            averageSale,
            salesByDay,
            cashFlowByMonth,
            topProducts,
            profitableProducts,
        };
    }, [orders, filter]);
};