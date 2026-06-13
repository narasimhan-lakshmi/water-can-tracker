import prisma from '../config/prisma.js';
import { parseDeliveryDate } from '../utils/deliveryValidation.js';

function buildHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function formatDelivery(delivery) {
  return {
    id: delivery.id,
    vendorId: delivery.vendorId,
    canCount: delivery.canCount,
    deliveryDate: delivery.deliveryDate,
    remarks: delivery.remarks,
    totalCost: delivery.totalCost,
    createdBy: delivery.createdBy,
    createdAt: delivery.createdAt,
    updatedAt: delivery.updatedAt,
    vendor: delivery.vendor
      ? {
          id: delivery.vendor.id,
          name: delivery.vendor.name,
          pricePerCan: delivery.vendor.pricePerCan,
          status: delivery.vendor.status,
        }
      : undefined,
    createdByUser: delivery.user
      ? {
          id: delivery.user.id,
          name: delivery.user.name,
          email: delivery.user.email,
          role: delivery.user.role,
        }
      : undefined,
  };
}

function getDeliveryInclude() {
  return {
    vendor: true,
    user: {
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    },
  };
}

export async function createDelivery({
  vendorId,
  canCount,
  deliveryDate,
  remarks,
  createdBy,
}) {
  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId.trim() },
  });

  if (!vendor) {
    throw buildHttpError('Vendor not found', 404);
  }

  if (vendor.status !== 'ACTIVE') {
    throw buildHttpError('Inactive vendor selected', 400);
  }

  const parsedCanCount = Number(canCount);
  const parsedDeliveryDate = parseDeliveryDate(deliveryDate);

  if (!parsedDeliveryDate) {
    throw buildHttpError('Delivery date is invalid', 400);
  }

  const totalCost = parsedCanCount * vendor.pricePerCan;

  const delivery = await prisma.delivery.create({
    data: {
      vendorId: vendor.id,
      canCount: parsedCanCount,
      deliveryDate: parsedDeliveryDate,
      remarks: remarks?.trim() || null,
      totalCost,
      createdBy,
    },
    include: getDeliveryInclude(),
  });

  return {
    message: 'Delivery created successfully',
    delivery: formatDelivery(delivery),
  };
}

export async function getDeliveries({
  page = 1,
  limit = 10,
  vendorId,
  startDate,
  endDate,
}) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const where = {
    deletedAt: null,
  };

  if (vendorId) {
    where.vendorId = vendorId;
  }

  if (startDate || endDate) {
    where.deliveryDate = {};

    if (startDate) {
      const parsedStart = new Date(startDate);
      if (Number.isNaN(parsedStart.getTime())) {
        throw buildHttpError('Start date is invalid', 400);
      }
      where.deliveryDate.gte = parsedStart;
    }

    if (endDate) {
      const parsedEnd = new Date(endDate);
      if (Number.isNaN(parsedEnd.getTime())) {
        throw buildHttpError('End date is invalid', 400);
      }
      parsedEnd.setHours(23, 59, 59, 999);
      where.deliveryDate.lte = parsedEnd;
    }
  }

  const [deliveries, total] = await Promise.all([
    prisma.delivery.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { deliveryDate: 'desc' },
      include: getDeliveryInclude(),
    }),
    prisma.delivery.count({ where }),
  ]);

  return {
    deliveries: deliveries.map(formatDelivery),
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
    total,
  };
}

export async function getDeliveryById(id) {
  const delivery = await prisma.delivery.findFirst({
    where: {
      id,
      deletedAt: null,
    },
    include: getDeliveryInclude(),
  });

  if (!delivery) {
    throw buildHttpError('Delivery not found', 404);
  }

  return formatDelivery(delivery);
}

export async function deleteDelivery(id) {
  const existing = await prisma.delivery.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!existing) {
    throw buildHttpError('Delivery not found', 404);
  }

  await prisma.delivery.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  return { message: 'Delivery deleted successfully' };
}
