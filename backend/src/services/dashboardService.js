import prisma from '../config/prisma.js';

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function getCurrentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

function getLast12MonthsRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

function getLast12MonthBuckets() {
  const now = new Date();
  const buckets = [];

  for (let i = 11; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      label: MONTH_LABELS[date.getMonth()],
      key: `${date.getFullYear()}-${date.getMonth() + 1}`,
    });
  }

  return buckets;
}

function notDeleted() {
  return { deletedAt: null };
}

export async function getDashboardSummary() {
  const { start, end } = getCurrentMonthRange();
  const monthFilter = {
    ...notDeleted(),
    deliveryDate: { gte: start, lte: end },
  };

  const [aggregate, totalDeliveriesThisMonth, activeVendors] = await Promise.all([
    prisma.delivery.aggregate({
      where: monthFilter,
      _sum: { canCount: true, totalCost: true },
    }),
    prisma.delivery.count({ where: monthFilter }),
    prisma.vendor.count({ where: { status: 'ACTIVE' } }),
  ]);

  return {
    totalCansThisMonth: aggregate._sum.canCount || 0,
    totalExpenseThisMonth: aggregate._sum.totalCost || 0,
    totalDeliveriesThisMonth,
    activeVendors,
  };
}

export async function getMonthlyConsumption() {
  const { start, end } = getLast12MonthsRange();
  const buckets = getLast12MonthBuckets();

  const deliveries = await prisma.delivery.findMany({
    where: {
      ...notDeleted(),
      deliveryDate: { gte: start, lte: end },
    },
    select: { canCount: true, deliveryDate: true },
  });

  const dataMap = new Map();

  for (const delivery of deliveries) {
    const date = new Date(delivery.deliveryDate);
    const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
    dataMap.set(key, (dataMap.get(key) || 0) + delivery.canCount);
  }

  return buckets.map((bucket) => ({
    month: bucket.label,
    totalCans: dataMap.get(bucket.key) || 0,
  }));
}

export async function getMonthlyExpenses() {
  const { start, end } = getLast12MonthsRange();
  const buckets = getLast12MonthBuckets();

  const deliveries = await prisma.delivery.findMany({
    where: {
      ...notDeleted(),
      deliveryDate: { gte: start, lte: end },
    },
    select: { totalCost: true, deliveryDate: true },
  });

  const dataMap = new Map();

  for (const delivery of deliveries) {
    const date = new Date(delivery.deliveryDate);
    const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
    dataMap.set(key, (dataMap.get(key) || 0) + delivery.totalCost);
  }

  return buckets.map((bucket) => ({
    month: bucket.label,
    totalExpense: dataMap.get(bucket.key) || 0,
  }));
}

export async function getVendorDistribution() {
  const grouped = await prisma.delivery.groupBy({
    by: ['vendorId'],
    where: notDeleted(),
    _sum: { canCount: true },
    orderBy: { _sum: { canCount: 'desc' } },
  });

  if (grouped.length === 0) {
    return [];
  }

  const vendorIds = grouped.map((item) => item.vendorId);
  const vendors = await prisma.vendor.findMany({
    where: { id: { in: vendorIds } },
    select: { id: true, name: true },
  });

  const vendorMap = new Map(vendors.map((vendor) => [vendor.id, vendor.name]));

  return grouped.map((item) => ({
    vendor: vendorMap.get(item.vendorId) || 'Unknown Vendor',
    cans: item._sum.canCount || 0,
  }));
}

export async function getRecentDeliveries() {
  const deliveries = await prisma.delivery.findMany({
    where: notDeleted(),
    orderBy: { deliveryDate: 'desc' },
    take: 5,
    include: {
      vendor: { select: { id: true, name: true, pricePerCan: true } },
      user: { select: { id: true, name: true } },
    },
  });

  return deliveries.map((delivery) => ({
    id: delivery.id,
    date: delivery.deliveryDate,
    vendor: delivery.vendor.name,
    canCount: delivery.canCount,
    cost: delivery.totalCost,
    createdBy: delivery.user.name,
  }));
}
