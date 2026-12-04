import { parseUtcDate } from '../../../utils/date';

/**
 * Exports filtered sales orders to a styled Excel (.xlsx) workbook.
 */
export async function exportSalesReportToExcel(ordersToExport, salesDateFilter, onShowToast) {
  if (!ordersToExport || ordersToExport.length === 0) {
    if (onShowToast) onShowToast('No sales records to export for this date range.', 'info');
    return;
  }

  const xlsxMod = await import('xlsx-js-style');
  const XLSX = xlsxMod.default || xlsxMod;

  const headers = [
    'Order ID',
    'Date',
    'Time',
    'Customer Name',
    'Phone',
    'Dining Mode',
    'Table Number',
    'Items Ordered',
    'Payment Method',
    'Payment Status',
    'Subtotal ($)',
    'Voucher Code',
    'Discount ($)',
    'VAT Tax ($)',
    'Service Fee ($)',
    'Total ($)',
    'Order Status'
  ];

  const dataRows = ordersToExport.map((o) => {
    const d = o.timestamp ? parseUtcDate(o.timestamp) : new Date();
    const itemsList = (o.items || [])
      .map((i, idx, arr) => `${i.quantity || 1}x ${i.name || ''}${idx < arr.length - 1 ? ',' : ''}`)
      .join('\n');
    return [
      o.id || '',
      d.toLocaleDateString('en-CA'),
      d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      o.customerName || 'Walk-in Guest',
      String(o.phone || 'N/A'),
      o.diningMode || 'dine-in',
      o.diningMode === 'dine-in' ? String(o.tableNumber || '01') : 'Takeaway',
      itemsList || 'N/A',
      o.paymentMethod === 'khqr' ? 'Bakong KHQR' : String(o.paymentMethod || 'CASH').toUpperCase(),
      o.paymentStatus || 'Paid',
      Number(o.subtotal || 0),
      o.promoCode || 'NONE',
      Number(o.discount || 0),
      Number(o.tax || 0),
      Number(o.serviceFee || 0),
      Number(o.total || 0),
      String(o.status || 'completed').toUpperCase()
    ];
  });

  // Summary row (excluding cancelled orders)
  const activeOrders = ordersToExport.filter((o) => o.status !== 'cancelled');
  const sumSubtotal = activeOrders.reduce((s, o) => s + Number(o.subtotal || 0), 0);
  const sumDiscount = activeOrders.reduce((s, o) => s + Number(o.discount || 0), 0);
  const sumTax = activeOrders.reduce((s, o) => s + Number(o.tax || 0), 0);
  const sumService = activeOrders.reduce((s, o) => s + Number(o.serviceFee || 0), 0);
  const sumTotal = activeOrders.reduce((s, o) => s + Number(o.total || 0), 0);

  const totalRow = [
    'TOTAL',
    '',
    '',
    `${activeOrders.length} active orders`,
    '',
    '',
    '',
    '',
    '',
    '',
    sumSubtotal,
    '',
    sumDiscount,
    sumTax,
    sumService,
    sumTotal,
    ''
  ];

  const aoa = [headers, ...dataRows, totalRow];
  const ws = XLSX.utils.aoa_to_sheet(aoa);

  ws['!cols'] = [
    { wch: 13 }, // Order ID
    { wch: 13 }, // Date
    { wch: 11 }, // Time
    { wch: 20 }, // Customer Name
    { wch: 16 }, // Phone
    { wch: 13 }, // Dining Mode
    { wch: 14 }, // Table Number
    { wch: 44 }, // Items Ordered
    { wch: 16 }, // Payment Method
    { wch: 16 }, // Payment Status
    { wch: 14 }, // Subtotal ($)
    { wch: 14 }, // Voucher Code
    { wch: 13 }, // Discount ($)
    { wch: 13 }, // VAT Tax ($)
    { wch: 15 }, // Service Fee ($)
    { wch: 14 }, // Total ($)
    { wch: 14 }  // Order Status
  ];

  ws['!rows'] = [
    { hpt: 24 },
    ...dataRows.map((row) => {
      const lineCount = String(row[7] || '').split('\n').length;
      return { hpt: Math.max(20, lineCount * 15) };
    }),
    { hpt: 24 }
  ];

  const moneyCols = [10, 12, 13, 14, 15];
  const totalRowIndex = aoa.length - 1;
  const totalCols = headers.length;

  for (let r = 0; r < aoa.length; r++) {
    for (let c = 0; c < totalCols; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (!ws[addr]) continue;

      if (r === 0) {
        ws[addr].s = {
          font: { bold: true, color: { rgb: '0F172A' } },
          fill: { fgColor: { rgb: 'F1F5F9' } },
          alignment: { vertical: 'center', horizontal: moneyCols.includes(c) ? 'right' : 'left' },
          border: { bottom: { style: 'thin', color: { rgb: 'CBD5E1' } } }
        };
        continue;
      }

      if (r === totalRowIndex) {
        if (moneyCols.includes(c) && typeof ws[addr].v === 'number') {
          ws[addr].t = 'n';
          ws[addr].z = '$#,##0.00';
        }
        ws[addr].s = {
          font: { bold: true, color: { rgb: '0F172A' } },
          fill: { fgColor: { rgb: 'F8FAFC' } },
          alignment: { vertical: 'center', horizontal: moneyCols.includes(c) ? 'right' : 'left' },
          border: { top: { style: 'thin', color: { rgb: '94A3B8' } } }
        };
        continue;
      }

      if (c === 4 || c === 6) {
        ws[addr].t = 's';
        ws[addr].z = '@';
      }
      if (moneyCols.includes(c) && typeof ws[addr].v === 'number') {
        ws[addr].t = 'n';
        ws[addr].z = '$#,##0.00';
      }

      ws[addr].s = {
        alignment: {
          vertical: 'top',
          horizontal: moneyCols.includes(c) ? 'right' : 'left',
          wrapText: true
        }
      };
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');

  const filterTag = salesDateFilter.toUpperCase();
  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Bistro_Sales_Report_${filterTag}_${dateStamp}.xlsx`);

  if (onShowToast) {
    onShowToast(`Exported ${ordersToExport.length} orders to Excel (.xlsx) successfully!`, 'success');
  }
}
