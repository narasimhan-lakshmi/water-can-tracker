import prisma from '../config/prisma.js';

function formatVendor(vendor) {
  return {
    id: vendor.id,
    name: vendor.name,
    phone: vendor.phone,
    pricePerCan: vendor.pricePerCan,
    status: vendor.status,
    createdAt: vendor.createdAt,
    updatedAt: vendor.updatedAt,
  };
}

function buildHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function createVendor({ name, phone, pricePerCan, status = 'ACTIVE' }) {
  const existing = await prisma.vendor.findUnique({
    where: { name: name.trim() },
  });

  if (existing) {
    throw buildHttpError('Vendor name already exists', 409);
  }

  await prisma.vendor.create({
    data: {
      name: name.trim(),
      phone: phone.trim(),
      pricePerCan: Number(pricePerCan),
      status,
    },
  });

  return { message: 'Vendor created successfully' };
}

export async function getVendors({ page = 1, limit = 10, search = '', status }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const where = {};

  if (search) {
    where.name = {
      contains: search.trim(),
      mode: 'insensitive',
    };
  }

  if (status) {
    if (!['ACTIVE', 'INACTIVE'].includes(status)) {
      throw buildHttpError('Status must be ACTIVE or INACTIVE', 400);
    }
    where.status = status;
  }

  const [vendors, total] = await Promise.all([
    prisma.vendor.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.vendor.count({ where }),
  ]);

  return {
    vendors: vendors.map(formatVendor),
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  };
}

export async function getVendorById(id) {
  const vendor = await prisma.vendor.findUnique({ where: { id } });

  if (!vendor) {
    throw buildHttpError('Vendor not found', 404);
  }

  return formatVendor(vendor);
}

export async function updateVendor(id, data) {
  const existing = await prisma.vendor.findUnique({ where: { id } });

  if (!existing) {
    throw buildHttpError('Vendor not found', 404);
  }

  if (data.name && data.name.trim() !== existing.name) {
    const nameTaken = await prisma.vendor.findUnique({
      where: { name: data.name.trim() },
    });

    if (nameTaken) {
      throw buildHttpError('Vendor name already exists', 409);
    }
  }

  const updateData = {};

  if (data.name !== undefined) updateData.name = data.name.trim();
  if (data.phone !== undefined) updateData.phone = data.phone.trim();
  if (data.pricePerCan !== undefined) updateData.pricePerCan = Number(data.pricePerCan);
  if (data.status !== undefined) updateData.status = data.status;

  const vendor = await prisma.vendor.update({
    where: { id },
    data: updateData,
  });

  return {
    message: 'Vendor updated successfully',
    vendor: formatVendor(vendor),
  };
}

export async function deactivateVendor(id) {
  const existing = await prisma.vendor.findUnique({ where: { id } });

  if (!existing) {
    throw buildHttpError('Vendor not found', 404);
  }

  const vendor = await prisma.vendor.update({
    where: { id },
    data: { status: 'INACTIVE' },
  });

  return {
    message: 'Vendor deactivated successfully',
    vendor: formatVendor(vendor),
  };
}
