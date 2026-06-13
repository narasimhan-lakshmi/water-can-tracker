import prisma from '../config/prisma.js';
import {
  formatReportDelivery,
  parseReportPeriod,
} from '../utils/reportUtils.js';

export async function getMonthlyReport(year, month) {
  const period = parseReportPeriod(year, month);

  const deliveries = await prisma.delivery.findMany({
    where: {
      deletedAt: null,
      deliveryDate: {
        gte: period.start,
        lte: period.end,
      },
    },
    orderBy: { deliveryDate: 'asc' },
    include: {
      vendor: { select: { id: true, name: true, pricePerCan: true } },
      user: { select: { id: true, name: true } },
    },
  });

  const formattedDeliveries = deliveries.map(formatReportDelivery);

  const totalCans = formattedDeliveries.reduce((sum, item) => sum + item.canCount, 0);
  const totalExpense = formattedDeliveries.reduce(
    (sum, item) => sum + item.totalCost,
    0
  );
  const totalDeliveries = formattedDeliveries.length;

  const vendorMap = new Map();

  for (const delivery of formattedDeliveries) {
    const existing = vendorMap.get(delivery.vendor) || {
      vendor: delivery.vendor,
      cans: 0,
      expense: 0,
      deliveries: 0,
    };

    existing.cans += delivery.canCount;
    existing.expense += delivery.totalCost;
    existing.deliveries += 1;
    vendorMap.set(delivery.vendor, existing);
  }

  const vendorBreakdown = Array.from(vendorMap.values()).sort(
    (a, b) => b.cans - a.cans
  );

  return {
    period: {
      month: period.month,
      year: period.year,
      label: period.label,
    },
    summary: {
      totalCans,
      totalExpense,
      totalDeliveries,
      averageCostPerCan: totalCans > 0 ? totalExpense / totalCans : 0,
    },
    vendorBreakdown,
    deliveries: formattedDeliveries,
  };
}

export async function getMonthlyReportForExport(year, month) {
  return getMonthlyReport(year, month);
}
