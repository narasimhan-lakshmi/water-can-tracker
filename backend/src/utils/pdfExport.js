import PDFDocument from 'pdfkit';

function formatCurrency(value) {
  return `INR ${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function buildMonthlyPdf(report) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).text('Water Can Tracker', { align: 'center' });
    doc.fontSize(14).text('Monthly Delivery Report', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#444444').text(report.period.label, {
      align: 'center',
    });
    doc.moveDown(1.5);

    doc.fillColor('#000000').fontSize(13).text('Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);
    doc.text(`Total Cans: ${report.summary.totalCans}`);
    doc.text(`Total Expense: ${formatCurrency(report.summary.totalExpense)}`);
    doc.text(`Total Deliveries: ${report.summary.totalDeliveries}`);
    doc.text(
      `Average Cost Per Can: ${formatCurrency(report.summary.averageCostPerCan)}`
    );
    doc.moveDown(1.5);

    doc.fontSize(13).text('Vendor Breakdown', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10);

    if (report.vendorBreakdown.length === 0) {
      doc.text('No vendor data for this period.');
    } else {
      report.vendorBreakdown.forEach((item) => {
        doc.text(
          `${item.vendor} — ${item.cans} cans, ${formatCurrency(item.expense)}, ${item.deliveries} deliveries`
        );
      });
    }

    doc.moveDown(1.5);
    doc.fontSize(13).text('Delivery Details', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(9);

    if (report.deliveries.length === 0) {
      doc.text('No deliveries recorded for this period.');
    } else {
      report.deliveries.forEach((delivery, index) => {
        if (doc.y > 720) {
          doc.addPage();
        }

        doc.text(
          `${index + 1}. ${formatDate(delivery.date)} | ${delivery.vendor} | ${delivery.canCount} cans | ${formatCurrency(delivery.totalCost)} | ${delivery.createdBy}`
        );

        if (delivery.remarks) {
          doc.fillColor('#666666').text(`   Remarks: ${delivery.remarks}`);
          doc.fillColor('#000000');
        }
      });
    }

    doc.moveDown(2);
    doc.fontSize(8).fillColor('#888888').text(
      `Generated on ${new Date().toLocaleString('en-IN')}`,
      { align: 'center' }
    );

    doc.end();
  });
}
