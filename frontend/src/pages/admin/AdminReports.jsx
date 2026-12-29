import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FileText, FileSpreadsheet, ChevronDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { addToast } from '../../store/toastSlice';
import { formatINR } from '../../utils/format';

const pdfINR = (val = 0) => `Rs. ${Number(val || 0).toLocaleString('en-IN')}`;

export default function AdminReports() {
  const dispatch = useDispatch();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    api
      .get('/admin/reports')
      .then(({ data }) => setReport(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const getDateStamp = () => new Date().toISOString().slice(0, 10);

  const downloadPDF = () => {
    setMenuOpen(false);
    const summary = report?.summary || {};
    const byCategory = report?.byCategory || [];
    const topProducts = report?.topProducts || [];
    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

    // Branded Forest Green Header
    doc.setFillColor(24, 61, 43); // #183D2B
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 82, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('WoodCraft Furniture', 40, 38);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Sales Report  |  Generated on ${dateStr}`, 40, 60);

    // Summary KPIs
    doc.setTextColor(36, 36, 36);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Executive Summary', 40, 114);

    autoTable(doc, {
      startY: 124,
      head: [['Metric', 'Value']],
      body: [
        ['Gross Revenue', pdfINR(summary.totalRevenue || 0)],
        ['Completed Orders', String(summary.totalOrders || 0)],
        ['Average Order Value', pdfINR(Math.round(summary.avgOrderValue || 0))],
        ['Active Categories', String(report?.totalCategories || byCategory.length)],
      ],
      theme: 'grid',
      headStyles: { fillColor: [24, 61, 43], textColor: 255 },
      styles: { fontSize: 10, cellPadding: 8 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 220 } },
    });

    // Revenue by Category
    let nextY = doc.lastAutoTable.finalY + 26;
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Revenue by Category', 40, nextY);

    autoTable(doc, {
      startY: nextY + 10,
      head: [['Category', 'Units Sold', 'Revenue']],
      body:
        byCategory.length > 0
          ? byCategory.map((c) => [c._id, String(c.units), pdfINR(c.revenue)])
          : [['No sales data yet', '0', pdfINR(0)]],
      theme: 'striped',
      headStyles: { fillColor: [24, 61, 43], textColor: 255 },
      styles: { fontSize: 10, cellPadding: 7 },
    });

    // Top Selling Products
    nextY = doc.lastAutoTable.finalY + 26;
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Top Selling Products', 40, nextY);

    autoTable(doc, {
      startY: nextY + 10,
      head: [['Product Name', 'Category', 'Price', 'Units Sold', 'Stock']],
      body:
        topProducts.length > 0
          ? topProducts.map((p) => [
              p.name,
              p.category?.name || 'Furniture',
              pdfINR(p.price),
              String(p.soldCount || 0),
              String(p.stock ?? 0),
            ])
          : [['No products found', '-', '-', '0', '0']],
      theme: 'striped',
      headStyles: { fillColor: [24, 61, 43], textColor: 255 },
      styles: { fontSize: 9.5, cellPadding: 6 },
    });

    const filename = `WoodCraft-Sales-Report-${getDateStamp()}.pdf`;
    doc.save(filename);
    dispatch(addToast({ message: `Saved ${filename}` }));
  };

  const downloadXLS = () => {
    setMenuOpen(false);
    const summary = report?.summary || {};
    const byCategory = report?.byCategory || [];
    const topProducts = report?.topProducts || [];

    const wb = XLSX.utils.book_new();

    // Sheet 1: Summary
    const summaryRows = [
      { Metric: 'Report Title', Value: 'WoodCraft Furniture - Sales Report' },
      { Metric: 'Generated On', Value: new Date().toLocaleString('en-IN') },
      { Metric: 'Gross Revenue (INR)', Value: Number(summary.totalRevenue || 0) },
      { Metric: 'Completed Orders', Value: Number(summary.totalOrders || 0) },
      { Metric: 'Average Order Value (INR)', Value: Math.round(summary.avgOrderValue || 0) },
      { Metric: 'Active Categories', Value: Number(report?.totalCategories || byCategory.length) },
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
    wsSummary['!cols'] = [{ wch: 28 }, { wch: 34 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

    // Sheet 2: Revenue by Category
    const catRows = byCategory.map((c) => ({
      Category: c._id,
      'Units Sold': Number(c.units || 0),
      'Revenue (INR)': Number(c.revenue || 0),
    }));
    const wsCats = XLSX.utils.json_to_sheet(
      catRows.length > 0 ? catRows : [{ Category: 'No data', 'Units Sold': 0, 'Revenue (INR)': 0 }]
    );
    wsCats['!cols'] = [{ wch: 24 }, { wch: 14 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsCats, 'Revenue by Category');

    // Sheet 3: Top Selling Products
    const prodRows = topProducts.map((p) => ({
      'Product Name': p.name,
      SKU: p.sku || '',
      Category: p.category?.name || 'Furniture',
      'Price (INR)': Number(p.price || 0),
      'Units Sold': Number(p.soldCount || 0),
      'Stock Available': Number(p.stock ?? 0),
    }));
    const wsProds = XLSX.utils.json_to_sheet(
      prodRows.length > 0
        ? prodRows
        : [{ 'Product Name': 'No data', SKU: '', Category: '', 'Price (INR)': 0, 'Units Sold': 0, 'Stock Available': 0 }]
    );
    wsProds['!cols'] = [{ wch: 30 }, { wch: 14 }, { wch: 18 }, { wch: 14 }, { wch: 12 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, wsProds, 'Top Products');

    const filename = `WoodCraft-Sales-Report-${getDateStamp()}.xls`;
    XLSX.writeFile(wb, filename, { bookType: 'biff8' });
    dispatch(addToast({ message: `Saved ${filename}` }));
  };

  if (loading) return <LoadingSpinner label="Generating sales reports..." />;

  const summary = report?.summary || {};
  const maxCatRev = Math.max(1, ...(report?.byCategory || []).map((c) => c.revenue));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-bold text-charcoal">Sales Reports</h1>

        {/* Download Report Dropdown (PDF / XLS) */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="btn-primary py-2.5 px-5 text-sm"
          >
            <Download size={16} />
            Download Report
            <ChevronDown size={15} className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-neutral-200 rounded-xl shadow-lg py-1.5 z-40">
              <button
                type="button"
                onClick={downloadPDF}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal hover:bg-forest-soft hover:text-forest transition-colors text-left"
              >
                <FileText size={17} className="text-red-600 shrink-0" />
                <div>
                  <p className="font-semibold leading-tight">Save as PDF</p>
                  <p className="text-[11px] text-charcoal-light">Formatted report (.pdf)</p>
                </div>
              </button>
              <button
                type="button"
                onClick={downloadXLS}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal hover:bg-forest-soft hover:text-forest transition-colors text-left border-t border-neutral-100"
              >
                <FileSpreadsheet size={17} className="text-emerald-700 shrink-0" />
                <div>
                  <p className="font-semibold leading-tight">Save as Excel</p>
                  <p className="text-[11px] text-charcoal-light">Spreadsheet workbook (.xls)</p>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-forest text-white rounded-2xl p-6">
          <p className="text-xs text-white/75">Gross Revenue</p>
          <p className="font-serif text-3xl font-bold mt-1">{formatINR(summary.totalRevenue)}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-2xl p-6">
          <p className="text-xs text-charcoal-muted">Completed Orders</p>
          <p className="font-serif text-3xl font-bold mt-1">{summary.totalOrders || 0}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-2xl p-6">
          <p className="text-xs text-charcoal-muted">Average Order Value</p>
          <p className="font-serif text-3xl font-bold mt-1">{formatINR(Math.round(summary.avgOrderValue || 0))}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-charcoal">Revenue by Category</h2>
          {(report?.byCategory || []).map((c) => (
            <div key={c._id} className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span>{c._id}</span>
                <span className="font-semibold text-forest">
                  {formatINR(c.revenue)} ({c.units} {c.units === 1 ? 'unit' : 'units'})
                </span>
              </div>
              <div className="h-2.5 bg-beige rounded-full overflow-hidden">
                <div className="h-full bg-forest rounded-full" style={{ width: `${(c.revenue / maxCatRev) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-3">
          <h2 className="font-serif text-xl font-bold text-charcoal">Top Selling Products</h2>
          {(report?.topProducts || []).map((p) => (
            <div key={p._id} className="flex items-center justify-between py-2 border-b border-neutral-100 last:border-0 text-sm">
              <span className="font-medium text-charcoal truncate pr-3">{p.name}</span>
              <span className="text-xs font-semibold text-forest shrink-0">{p.soldCount} sold</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
