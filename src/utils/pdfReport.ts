import { jsPDF } from 'jspdf';
import type { SoilReport } from '../types/models';

export function evaluateNutrientLevel(
  metric: 'ph' | 'ec' | 'oc' | 'n' | 'p' | 'k',
  value: number
): { label: string; tone: 'optimal' | 'warning' | 'alert' } {
  switch (metric) {
    case 'ph':
      if (value < 6.0) return { label: 'Acidic', tone: 'warning' };
      if (value > 7.8) return { label: 'Alkaline', tone: 'warning' };
      return { label: 'Neutral (Optimal)', tone: 'optimal' };
    case 'ec':
      if (value > 2.0) return { label: 'High Salinity', tone: 'alert' };
      if (value > 1.0) return { label: 'Moderate', tone: 'warning' };
      return { label: 'Normal', tone: 'optimal' };
    case 'oc':
      if (value < 0.5) return { label: 'Low', tone: 'alert' };
      if (value <= 0.75) return { label: 'Medium', tone: 'warning' };
      return { label: 'High (Optimal)', tone: 'optimal' };
    case 'n':
      if (value < 280) return { label: 'Low', tone: 'alert' };
      if (value <= 560) return { label: 'Medium', tone: 'optimal' };
      return { label: 'High', tone: 'optimal' };
    case 'p':
      if (value < 10) return { label: 'Low', tone: 'alert' };
      if (value <= 25) return { label: 'Medium', tone: 'optimal' };
      return { label: 'High', tone: 'optimal' };
    case 'k':
      if (value < 108) return { label: 'Low', tone: 'alert' };
      if (value <= 280) return { label: 'Medium', tone: 'optimal' };
      return { label: 'High', tone: 'optimal' };
  }
}

export function downloadSoilReportPdf(report: SoilReport): void {
  // If an admin uploaded a real PDF file for this report, download it directly
  if (report.uploadedPdfDataUrl) {
    const link = document.createElement('a');
    link.href = report.uploadedPdfDataUrl;
    link.download = report.uploadedPdfName || `BHOO-MITRA_${report.reportId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band (Forest Green)
  doc.setFillColor(27, 77, 62);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('BHOO-MITRA', 16, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Digital Soil Testing Appointment & Report Access Portal', 16, 22);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, pageWidth - 16, 15, {
    align: 'right',
  });
  doc.text(`Report ID: ${report.reportId}`, pageWidth - 16, 22, { align: 'right' });

  // Demo Data Notice Banner
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(217, 119, 6);
  doc.rect(14, 40, pageWidth - 28, 12, 'FD');
  doc.setTextColor(146, 64, 14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(
    'PROTOTYPE DEMONSTRATION REPORT (DEMO DATA) — Not an official government Soil Health Card.',
    pageWidth / 2,
    47.5,
    { align: 'center' }
  );

  // Farmer & Sample Info
  doc.setTextColor(20, 34, 27);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Farmer & Sample Summary', 16, 62);

  doc.setDrawColor(226, 232, 223);
  doc.line(16, 64.5, pageWidth - 16, 64.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const metaLeft = [
    `Farmer Name: ${report.farmerName}`,
    `Appointment ID: ${report.appointmentId}`,
    `Soil Type: ${report.soilType}`,
  ];
  const metaRight = [
    `Report ID: ${report.reportId}`,
    `Sample ID: ${report.sampleId}`,
    `Testing Date: ${report.testingDate}`,
  ];

  metaLeft.forEach((line, idx) => doc.text(line, 16, 72 + idx * 7));
  metaRight.forEach((line, idx) => doc.text(line, 112, 72 + idx * 7));

  // Soil Parameter Table
  let y = 100;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Soil Nutrient & Property Analysis', 16, y);
  y += 4;

  // Table header
  doc.setFillColor(243, 246, 241);
  doc.rect(16, y, pageWidth - 32, 9, 'F');
  doc.setFontSize(9.5);
  doc.setTextColor(27, 77, 62);
  doc.text('Parameter', 20, y + 6);
  doc.text('Measured Value', 88, y + 6);
  doc.text('Reference Range', 126, y + 6);
  doc.text('Status', 168, y + 6);
  y += 9;

  const rows: Array<{
    name: string;
    val: string;
    range: string;
    status: string;
  }> = [
    {
      name: 'Soil pH Value',
      val: `${report.phValue.toFixed(2)}`,
      range: '6.50 - 7.50',
      status: evaluateNutrientLevel('ph', report.phValue).label,
    },
    {
      name: 'Electrical Conductivity (EC)',
      val: `${report.electricalConductivity.toFixed(2)} dS/m`,
      range: '< 1.00 dS/m',
      status: evaluateNutrientLevel('ec', report.electricalConductivity).label,
    },
    {
      name: 'Organic Carbon (OC)',
      val: `${report.organicCarbon.toFixed(2)} %`,
      range: '0.50 - 0.75 %',
      status: evaluateNutrientLevel('oc', report.organicCarbon).label,
    },
    {
      name: 'Available Nitrogen (N)',
      val: `${report.nitrogen} kg/ha`,
      range: '280 - 560 kg/ha',
      status: evaluateNutrientLevel('n', report.nitrogen).label,
    },
    {
      name: 'Available Phosphorus (P)',
      val: `${report.phosphorus} kg/ha`,
      range: '10 - 25 kg/ha',
      status: evaluateNutrientLevel('p', report.phosphorus).label,
    },
    {
      name: 'Available Potassium (K)',
      val: `${report.potassium} kg/ha`,
      range: '108 - 280 kg/ha',
      status: evaluateNutrientLevel('k', report.potassium).label,
    },
  ];

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(20, 34, 27);
  rows.forEach((row, index) => {
    if (index % 2 === 1) {
      doc.setFillColor(250, 251, 249);
      doc.rect(16, y, pageWidth - 32, 9, 'F');
    }
    doc.setDrawColor(226, 232, 223);
    doc.line(16, y + 9, pageWidth - 16, y + 9);
    doc.text(row.name, 20, y + 6);
    doc.text(row.val, 88, y + 6);
    doc.text(row.range, 126, y + 6);
    doc.text(row.status, 168, y + 6);
    y += 9;
  });

  // Lab Remarks
  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Laboratory Remarks & Guidance', 16, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const splitRemarks = doc.splitTextToSize(report.labRemarks || 'No remarks recorded.', pageWidth - 32);
  doc.text(splitRemarks, 16, y);

  // Footer
  doc.setDrawColor(226, 232, 223);
  doc.line(16, 272, pageWidth - 16, 272);
  doc.setFontSize(8.5);
  doc.setTextColor(78, 97, 86);
  doc.text(
    'BHOO-MITRA Digital Soil Testing Portal (Academic & Community Prototype). Values shown are demonstration data.',
    16,
    279
  );

  doc.save(`BHOO-MITRA_Report_${report.reportId}.pdf`);
}
