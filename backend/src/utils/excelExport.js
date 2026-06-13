import ExcelJS from 'exceljs';

function formatCurrency(value) {
  return Number(value || 0).toFixed(2);
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export async function buildMonthlyExcel(report) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Water Can Tracker';
  workbook.created = new Date();

  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 30 },
    { header: 'Value', key: 'value', width: 20 },
  ];

  summarySheet.addRow({ metric: 'Report Period', value: report.period.label });
  summarySheet.addRow({ metric: 'Total Cans', value: report.summary.totalCans });
  summarySheet.addRow({
    metric: 'Total Expense (INR)',
    value: formatCurrency(report.summary.totalExpense),
  });
  summarySheet.addRow({
    metric: 'Total Deliveries',
    value: report.summary.totalDeliveries,
  });
  summarySheet.addRow({
    metric: 'Average Cost Per Can (INR)',
    value: formatCurrency(report.summary.averageCostPerCan),
  });

  summarySheet.getRow(1).font = { bold: true };

  const vendorSheet = workbook.addWorksheet('Vendor Breakdown');
  vendorSheet.columns = [
    { header: 'Vendor', key: 'vendor', width: 24 },
    { header: 'Total Cans', key: 'cans', width: 14 },
    { header: 'Total Expense (INR)', key: 'expense', width: 18 },
    { header: 'Deliveries', key: 'deliveries', width: 14 },
  ];

  report.vendorBreakdown.forEach((item) => {
    vendorSheet.addRow({
      vendor: item.vendor,
      cans: item.cans,
      expense: formatCurrency(item.expense),
      deliveries: item.deliveries,
    });
  });

  vendorSheet.getRow(1).font = { bold: true };

  const deliverySheet = workbook.addWorksheet('Deliveries');
  deliverySheet.columns = [
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Vendor', key: 'vendor', width: 22 },
    { header: 'Can Count', key: 'canCount', width: 12 },
    { header: 'Price Per Can', key: 'pricePerCan', width: 14 },
    { header: 'Total Cost', key: 'totalCost', width: 14 },
    { header: 'Created By', key: 'createdBy', width: 18 },
    { header: 'Remarks', key: 'remarks', width: 24 },
  ];

  report.deliveries.forEach((delivery) => {
    deliverySheet.addRow({
      date: formatDate(delivery.date),
      vendor: delivery.vendor,
      canCount: delivery.canCount,
      pricePerCan: formatCurrency(delivery.pricePerCan),
      totalCost: formatCurrency(delivery.totalCost),
      createdBy: delivery.createdBy,
      remarks: delivery.remarks,
    });
  });

  deliverySheet.getRow(1).font = { bold: true };

  return workbook.xlsx.writeBuffer();
}
