import { HardCollectionCase } from "@/types/hardCollection";
import { formatCurrency } from "@/utils/hardCollectionUtils";
import html2pdf from "html2pdf.js";
import jsPDF from "jspdf";

// export async function generateJobSheetPDF(
//   caseData: HardCollectionCase,
// ): Promise<Blob> {
//   try {
//     const htmlContent = generateJobSheetHTML(caseData);
//     const tempDiv = document.createElement("div");
//     tempDiv.innerHTML = htmlContent;
//     tempDiv.style.position = "absolute";
//     tempDiv.style.left = "-9999px";
//     tempDiv.style.top = "0";
//     document.body.appendChild(tempDiv);

//     const options = {
//       margin: [10, 10, 10, 10] as [number, number, number, number],
//       filename: `jobsheet-${caseData.id}-${new Date().toISOString().split("T")[0]}.pdf`,
//       image: { type: "jpeg" as const, quality: 0.98 },
//       html2canvas: { scale: 2, useCORS: true, letterRendering: true },
//       jsPDF: { unit: "mm" as const, format: "a4" as const, orientation: "portrait" as const },
//     };

//     const pdfBlob = await html2pdf().set(options).from(tempDiv).output("blob");
//     document.body.removeChild(tempDiv);
//     return pdfBlob as Blob;
//   } catch (error) {
//     console.error("Error generating PDF:", error);
//     throw new Error("Failed to generate PDF. Please try again.");
//   }
// }

/**
 * Generate a PDF from an existing DOM element.
 * Prefer this over the HTML-string approach to ensure the PDF matches the on-screen layout.
 */
export async function generateJobSheetPDFFromElement(
  element: HTMLElement,
  filename: string,
): Promise<Blob> {
  // Clone the node to avoid reflow/paint on the visible UI and to force a white background
  const clone = element.cloneNode(true) as HTMLElement;
  // Ensure background is white; padding handled by container to avoid offset
  clone.style.background = "#ffffff";
  clone.style.margin = "0 auto";

  // Put the clone in an offscreen container but keep it in normal flow (visibility hidden avoids 0-size issues)
  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "0";
  wrapper.style.top = "0";
  wrapper.style.width = "100%";
  wrapper.style.zIndex = "-1";
  // Keep it in layout to avoid zero-size rendering, but make it fully transparent
  wrapper.style.opacity = "0";
  wrapper.style.pointerEvents = "none";

  // Create a page-sized container with proper centering
  const mmToPx = (mm: number) => (mm / 25.4) * 96;
  const pageWidthPx = 794; // A4 width in px @ 96dpi
  const marginMm = 15; // 15mm margins on each side for better centering
  const marginPx = mmToPx(marginMm);
  const contentWidthPx = Math.round(pageWidthPx - marginPx * 2);

  const page = document.createElement("div");
  page.style.width = `${pageWidthPx}px`;
  page.style.background = "#ffffff";
  page.style.margin = "0 auto";
  page.style.display = "block";
  page.style.padding = `0 ${marginPx}px`;
  page.style.boxSizing = "border-box";

  const content = document.createElement("div");
  content.style.width = `${contentWidthPx}px`;
  content.style.margin = "0 auto";
  content.style.padding = "0";
  content.appendChild(clone);

  page.appendChild(content);
  wrapper.appendChild(page);
  document.body.appendChild(wrapper);

  try {
    const options = {
      margin: [10, 0, 10, 0] as [number, number, number, number], // top, right, bottom, left - no side margins (handled by padding)
      filename,
      image: { type: "jpeg" as const, quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true,
        backgroundColor: "#ffffff",
      },
      jsPDF: {
        unit: "mm" as const,
        format: "a4" as const,
        orientation: "portrait" as const,
      },
    };

    const blob = (await (html2pdf() as any)
      .set(options)
      .from(page)
      .output("blob")) as Blob;
    return blob;
  } finally {
    document.body.removeChild(wrapper);
  }
}

// function generateJobSheetHTML(caseData: HardCollectionCase): string {
//   const currentDate = new Date().toLocaleDateString("uz-UZ", {
//     year: "numeric",
//     month: "long",
//     day: "numeric",
//   });

//   const statusLabel: string =
//     typeof caseData.status === "string"
//       ? caseData.status
//       : caseData.status?.code ?? caseData.status?.description ?? "N/A";

//   const nextActionDate = caseData.nextActionDate
//     ? new Date(caseData.nextActionDate).toLocaleDateString("uz-UZ")
//     : "N/A";

//   // Generate products HTML if available
//   let productsHTML = "";
//   if (caseData.products && caseData.products.length > 0) {
//     const productsTotal = caseData.products.reduce(
//       (sum, p) => sum + p.amount,
//       0
//     );
//     const productRows = caseData.products
//       .map(
//         (product) => `
//         <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
//           <div>
//             <p style="font-weight: 500; font-size: 12px; margin: 0;">${product.productName}</p>
//             <p style="font-size: 10px; color: #6b7280; margin: 2px 0 0 0;">${product.productType}</p>
//           </div>
//           <p style="font-weight: 600; color: #16a34a; margin: 0;">${formatCurrency(product.amount)}</p>
//         </div>
//       `
//       )
//       .join("");

//     productsHTML = `
//       <div style="border: 2px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 20px; background: white;">
//         <h3 style="font-size: 16px; font-weight: 700; margin: 0 0 12px 0; color: #7c3aed;">📦 Mahsulotlar</h3>
//         ${productRows}
//         <div style="border-top: 2px solid #e5e7eb; margin-top: 8px; padding-top: 12px; display: flex; justify-content: space-between;">
//           <span style="font-weight: 700;">Jami:</span>
//           <span style="font-size: 16px; font-weight: 700; color: #16a34a;">${formatCurrency(productsTotal)}</span>
//         </div>
//       </div>
//     `;
//   }

//   // Generate notes HTML if available
//   const notesHTML = caseData.notes
//     ? `
//       <div style="border: 2px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 20px; background: white;">
//         <h3 style="font-size: 14px; font-weight: 700; margin: 0 0 8px 0; color: #374151;">Izohlar</h3>
//         <p style="font-size: 12px; color: #4b5563; margin: 0; white-space: pre-wrap;">${caseData.notes}</p>
//       </div>
//     `
//     : "";

//   const priorityColor =
//     caseData.priority === "urgent" || caseData.priority === "high"
//       ? "#dc2626"
//       : "#6b7280";

//   const daysColor =
//     caseData.daysPastDue > 90
//       ? "#dc2626"
//       : caseData.daysPastDue > 30
//         ? "#ca8a04"
//         : "#16a34a";

//   return `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <meta charset="UTF-8">
//       <title>Job Sheet - ${caseData.id}</title>
//       <style>
//         * { margin: 0; padding: 0; box-sizing: border-box; }
//         body {
//           font-family: Arial, sans-serif;
//           padding: 30px;
//           background: white;
//           color: #1f2937;
//           font-size: 12px;
//         }
//         .header {
//           border-bottom: 3px solid #2563eb;
//           padding-bottom: 16px;
//           margin-bottom: 24px;
//           display: flex;
//           justify-content: space-between;
//           align-items: flex-start;
//         }
//         .header h1 {
//           font-size: 32px;
//           font-weight: 700;
//           color: #1e40af;
//           margin: 0;
//         }
//         .header-subtitle {
//           color: #6b7280;
//           font-size: 12px;
//           margin-top: 4px;
//         }
//         .header-info {
//           text-align: right;
//           font-size: 11px;
//           color: #4b5563;
//         }
//         .main-card {
//           border: 2px solid #e5e7eb;
//           border-radius: 8px;
//           padding: 20px;
//           margin-bottom: 20px;
//           background: white;
//         }
//         .grid-2 {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 32px;
//         }
//         .grid-3 {
//           display: grid;
//           grid-template-columns: 1fr 1fr 1fr;
//           gap: 16px;
//         }
//         .section-title {
//           font-size: 16px;
//           font-weight: 700;
//           margin-bottom: 16px;
//           color: #111827;
//         }
//         .info-item {
//           margin-bottom: 12px;
//         }
//         .info-label {
//           font-size: 10px;
//           color: #6b7280;
//           margin-bottom: 4px;
//         }
//         .info-value {
//           font-weight: 600;
//           font-size: 13px;
//           color: #1f2937;
//         }
//         .info-value-large {
//           font-size: 20px;
//           font-weight: 700;
//         }
//         .text-red { color: #dc2626; }
//         .text-green { color: #16a34a; }
//         .text-blue { color: #2563eb; }
//         .badge {
//           display: inline-block;
//           padding: 4px 12px;
//           border-radius: 4px;
//           font-size: 11px;
//           font-weight: 600;
//           text-transform: uppercase;
//         }
//         .small-card {
//           border: 2px solid #e5e7eb;
//           border-radius: 8px;
//           padding: 12px;
//           background: white;
//         }
//         .action-card {
//           border: 2px solid #bfdbfe;
//           border-radius: 8px;
//           padding: 16px;
//           margin-bottom: 20px;
//           background: #eff6ff;
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//         }
//         .footer {
//           border-top: 3px solid #2563eb;
//           padding-top: 24px;
//           margin-top: 32px;
//           display: flex;
//           justify-content: space-between;
//           align-items: flex-end;
//         }
//         .signature-box {
//           text-align: center;
//         }
//         .signature-line {
//           border-bottom: 2px solid #374151;
//           width: 180px;
//           height: 50px;
//           margin-bottom: 8px;
//         }
//         .signature-name {
//           font-size: 12px;
//           font-weight: 500;
//         }
//         .signature-label {
//           font-size: 10px;
//           color: #6b7280;
//           margin-bottom: 4px;
//         }
//       </style>
//     </head>
//     <body>
//       <!-- Header -->
//       <div class="header">
//         <div>
//           <h1>ISH VARAG'I</h1>
//           <p class="header-subtitle">Qarz yig'ish bo'limi</p>
//         </div>
//         <div class="header-info">
//           <p><strong>Sana:</strong> ${currentDate}</p>
//           <p><strong>Ish ID:</strong> ${caseData.id}</p>
//         </div>
//       </div>

//       <!-- Main Information -->
//       <div class="main-card">
//         <div class="grid-2">
//           <!-- Debtor Info -->
//           <div>
//             <h3 class="section-title">👤 Qarzdor ma'lumotlari</h3>
//             <div class="info-item">
//               <p class="info-label">F.I.O</p>
//               <p class="info-value">${caseData.debtorName}</p>
//             </div>
//             <div class="info-item">
//               <p class="info-label">📞 Telefon</p>
//               <p class="info-value">${caseData.debtorPhone || "Mavjud emas"}</p>
//             </div>
//             ${
//               caseData.debtorAddress
//                 ? `
//             <div class="info-item">
//               <p class="info-label">📍 Manzil</p>
//               <p class="info-value">${caseData.debtorAddress}</p>
//             </div>
//             `
//                 : ""
//             }
//           </div>

//           <!-- Debt Info -->
//           <div>
//             <h3 class="section-title">💰 Qarz ma'lumotlari</h3>
//             <div class="info-item">
//               <p class="info-label">Hisob raqami</p>
//               <p class="info-value">${caseData.accountNumber}</p>
//             </div>
//             <div class="info-item">
//               <p class="info-label">Joriy qarz</p>
//               <p class="info-value info-value-large text-red">${formatCurrency(caseData.currentBalance)}</p>
//             </div>
//             <div class="info-item">
//               <p class="info-label">⚠️ Kechikish</p>
//               <p class="info-value" style="color: ${daysColor};">
//                 <strong>${caseData.daysPastDue}</strong> kun kechikish
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>

//       <!-- Status Cards -->
//       <div class="grid-3" style="margin-bottom: 20px;">
//         <div class="small-card">
//           <p class="info-label">Muhimlik</p>
//           <span class="badge" style="background: ${priorityColor}; color: white;">
//             ${caseData.priority.toUpperCase()}
//           </span>
//         </div>
//         <div class="small-card">
//           <p class="info-label">Holat</p>
//           <span class="badge" style="background: #e5e7eb; color: #1f2937;">
//             ${statusLabel.toUpperCase()}
//           </span>
//         </div>
//         <div class="small-card">
//           <p class="info-label">Tayinlangan</p>
//           <p class="info-value">${caseData.assignedCollector}</p>
//         </div>
//       </div>

//       <!-- Products -->
//       ${productsHTML}

//       <!-- Next Action -->
//       <div class="action-card">
//         <div>
//           <p class="info-label">📅 Keyingi harakat</p>
//           <p class="info-value">${caseData.nextAction}</p>
//         </div>
//         <div style="text-align: right;">
//           <p class="info-label">Sana</p>
//           <p class="info-value">${nextActionDate}</p>
//         </div>
//       </div>

//       <!-- Notes -->
//       ${notesHTML}

//       <!-- Footer -->
//       <div class="footer">
//         <div class="signature-box">
//           <p class="signature-label">Yig'uvchi</p>
//           <div class="signature-line"></div>
//           <p class="signature-name">${caseData.assignedCollector}</p>
//         </div>
//         <div style="text-align: center;">
//           <p style="font-size: 11px; color: #6b7280;">${currentDate}</p>
//         </div>
//         <div class="signature-box">
//           <p class="signature-label">Rahbar</p>
//           <div class="signature-line"></div>
//           <p class="signature-name">_______________</p>
//         </div>
//       </div>
//     </body>
//     </html>
//   `;
// }

export function autoGenerateJobSheet(caseData: HardCollectionCase): void {
  console.log(`Job sheet auto-generated for case: ${caseData.id}`);
}

function generateJobSheetHTML(caseData: HardCollectionCase): string {
  const currentDate = new Date().toLocaleDateString("uz-UZ", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const statusLabel =
    typeof caseData.status === "string"
      ? caseData.status
      : (caseData.status?.code ?? caseData.status?.description ?? "N/A");

  const nextActionDate = caseData.nextActionDate
    ? new Date(caseData.nextActionDate).toLocaleDateString("uz-UZ")
    : "Mavjud emas";

  const productsTotal =
    caseData.products?.reduce((sum, p) => sum + p.amount, 0) ?? 0;

  return `
<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ish varag'i - ${caseData.id}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; padding: 40px; background: white; color: #333; line-height: 1.6; }
    .header { border-bottom: 3px solid #333; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; }
    .header h1 { font-size: 32px; font-weight: bold; }
    .header-info { text-align: right; font-size: 14px; color: #666; }
    .section { margin-bottom: 30px; page-break-inside: avoid; }
    .section-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; padding-bottom: 5px; border-bottom: 2px solid #e5e7eb; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
    .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; }
    .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
    .info-label { color: #666; font-weight: 500; }
    .info-value { font-weight: 600; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; background: #e5e7eb; }
    .badge-danger { background: #fee2e2; color: #991b1b; }
    .badge-warning { background: #fef3c7; color: #92400e; }
    .text-red { color: #dc2626; }
    .text-green { color: #16a34a; }
    .text-yellow { color: #ca8a04; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
    th { background: #f9fafb; font-weight: 600; }
    .remark { border-left: 4px solid #3b82f6; padding: 12px; margin-bottom: 12px; background: #f9fafb; }
    .footer { border-top: 3px solid #333; padding-top: 30px; margin-top: 50px; }
    .signature-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 30px; }
    .signature-line { border-bottom: 2px solid #666; height: 60px; margin-top: 10px; }
  </style>
</head>

<body>
  <div class="header">
    <div>
      <h1>ISH VARAG'I</h1>
      <p style="color:#666;font-size:14px;">Qarz yig'ish bo'limi</p>
    </div>
    <div class="header-info">
      <p>Sana: ${currentDate}</p>
      <p>Ish ID: ${caseData.id}</p>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <div class="section-title">Qarzdor ma'lumotlari</div>
      <div class="info-row"><span class="info-label">F.I.O:</span><span class="info-value">${caseData.debtorName}</span></div>
      <div class="info-row"><span class="info-label">Telefon:</span><span class="info-value">${caseData.debtorPhone || "Mavjud emas"}</span></div>
      <div class="info-row"><span class="info-label">Manzil:</span><span class="info-value">${caseData.debtorAddress || "Mavjud emas"}</span></div>
    </div>

    <div class="card">
      <div class="section-title">Qarz ma'lumotlari</div>
      <div class="info-row"><span class="info-label">Shartnoma:</span><span class="info-value">${caseData.accountNumber}</span></div>
      <div class="info-row"><span class="info-label">Joriy balans:</span><span class="info-value text-red">${formatCurrency(caseData.currentBalance)}</span></div>
      <div class="info-row">
        <span class="info-label">Kechikish:</span>
        <span class="info-value ${
          caseData.daysPastDue > 90
            ? "text-red"
            : caseData.daysPastDue > 30
              ? "text-yellow"
              : "text-green"
        }">${caseData.daysPastDue} kun</span>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="card">
      <div class="section-title">Yig'ish holati</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px;">
        <div><p class="info-label">Muhimlik</p><span class="badge ${
          caseData.priority === "urgent"
            ? "badge-danger"
            : caseData.priority === "high"
              ? "badge-warning"
              : ""
        }">${caseData.priority}</span></div>
        <div><p class="info-label">Holat</p><span class="badge">${statusLabel}</span></div>
        <div><p class="info-label">Tayinlangan</p><p class="info-value">${caseData.assignedCollector}</p></div>
        <div><p class="info-label">Keyingi harakat</p><p class="info-value">${caseData.nextAction}</p></div>
      </div>
    </div>
  </div>

  ${
    caseData.products && caseData.products.length > 0
      ? `
  <div class="section">
    <div class="card">
      <div class="section-title">Mahsulotlar</div>
      ${caseData.products
        .map(
          (p) => `
        <div class="info-row">
          <div>
            <strong>${p.productName}</strong><br/>
            <span style="font-size:12px;color:#666">${p.productType}</span>
          </div>
          <strong>${formatCurrency(p.amount)}</strong>
        </div>
      `,
        )
        .join("")}
      <div class="info-row">
        <strong>Jami:</strong>
        <strong>${formatCurrency(productsTotal)}</strong>
      </div>
    </div>
  </div>
  `
      : ""
  }

  ${
    caseData.notes
      ? `
  <div class="section">
    <div class="card">
      <div class="section-title">Izohlar</div>
      <p style="white-space:pre-wrap;">${caseData.notes}</p>
    </div>
  </div>
  `
      : ""
  }

  <div class="footer">
    <div class="signature-grid">
      <div>
        <p class="info-label">Yig'uvchi</p>
        <div class="signature-line"></div>
        <p>${caseData.assignedCollector}</p>
      </div>
      <div>
        <p class="info-label">Rahbar</p>
        <div class="signature-line"></div>
      </div>
    </div>
    <p style="text-align:center;font-size:12px;color:#666;">
      Ushbu hujjat ${currentDate} sanasida avtomatik yaratilgan
    </p>
  </div>
</body>
</html>
`;
}

export async function generateJobSheetPDF(
  caseData: HardCollectionCase,
): Promise<Blob> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let yPos = margin;

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const statusLabel =
    typeof caseData.status === "string"
      ? // ? caseData.status?.toUpperCase()
        caseData.status
      : (caseData.status?.code?.toUpperCase() ?? "N/A");

  const nextActionDate = caseData.nextActionDate
    ? new Date(caseData.nextActionDate).toLocaleDateString("en-US")
    : "N/A";

  const formatCurrencySafe = (amount?: number) =>
    amount ? formatCurrency(amount) : "0";

  // Header
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("JOB SHEET", margin, yPos);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Collection Department", margin, yPos + 7);

  doc.setFontSize(9);
  doc.text(`Date: ${currentDate}`, pageWidth - margin, yPos, {
    align: "right",
  });
  doc.text(`Job ID: ${caseData.id}`, pageWidth - margin, yPos + 5, {
    align: "right",
  });

  yPos += 15;
  doc.setLineWidth(0.5);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 10;

  // Helpers
  const addSection = (title: string) => {
    if (yPos > pageHeight - 30) {
      doc.addPage();
      yPos = margin;
    }
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(title, margin, yPos);
    yPos += 7;
  };

  const addField = (label: string, value: string, isLarge = false) => {
    if (yPos > pageHeight - 30) {
      doc.addPage();
      yPos = margin;
    }
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(label, margin, yPos);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0);
    if (isLarge) doc.setFontSize(11);
    doc.text(value, margin + 60, yPos);
    yPos += 6;
    doc.setFontSize(9);
  };

  // Debtor Information
  addSection("Debtor Information");
  addField("Full Name:", caseData.debtorName);
  addField("Phone:", caseData.debtorPhone || "Not available");
  if (caseData.debtorEmail) addField("Email:", caseData.debtorEmail);
  if (caseData.debtorAddress) addField("Address:", caseData.debtorAddress);

  // Contract & Debt Information
  yPos += 5;
  addSection("Contract & Debt Information");
  addField("Account Number:", caseData.accountNumber);
  if (caseData.originalAmount)
    addField("Original Debt:", formatCurrencySafe(caseData.originalAmount));
  addField("Current Debt:", formatCurrencySafe(caseData.currentBalance), true);
  addField("Days Overdue:", `${caseData.daysPastDue} days`);
  if (caseData.collectionStage)
    addField("Collection Stage:", caseData.collectionStage);

  // Status & Assignment
  yPos += 5;
  addSection("Status & Assignment");
  addField("Priority:", caseData.priority.toUpperCase());
  addField("Status:", statusLabel);
  addField("Assigned To:", caseData.assignedCollector);
  addField("Contact Attempts:", `${caseData.contactAttempts || 0}`);
  if (caseData.lastContactDate)
    addField(
      "Last Contact:",
      new Date(caseData.lastContactDate).toLocaleDateString("en-US"),
    );

  // Financial Details
  if (
    caseData.interestRate ||
    caseData.penaltyAmount ||
    caseData.totalAmountDue
  ) {
    yPos += 5;
    addSection("Financial Details");
    if (caseData.interestRate)
      addField("Interest Rate:", `${caseData.interestRate}%`);
    if (caseData.penaltyAmount)
      addField("Penalty Amount:", formatCurrencySafe(caseData.penaltyAmount));
    if (caseData.totalAmountDue)
      addField(
        "Total Amount Due:",
        formatCurrencySafe(caseData.totalAmountDue),
        true,
      );
  }

  // Next Action
  yPos += 5;
  addSection("Next Action");
  addField("Action:", caseData.nextAction || "N/A");
  addField("Date:", nextActionDate);

  // Payment History
  if (caseData.paymentHistory && caseData.paymentHistory.length > 0) {
    yPos += 8;
    addSection("Payment History");

    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    const colWidths = [30, 35, 35, 40];
    const headers = ["Date", "Amount", "Method", "Reference"];
    let xPos = margin;
    headers.forEach((h, i) => {
      doc.text(h, xPos, yPos);
      xPos += colWidths[i];
    });
    yPos += 5;

    doc.setFont("helvetica", "normal");
    caseData.paymentHistory.forEach((payment) => {
      if (yPos > pageHeight - 20) {
        doc.addPage();
        yPos = margin;
      }
      xPos = margin;
      doc.text(new Date(payment.date).toLocaleDateString("en-US"), xPos, yPos);
      xPos += colWidths[0];
      doc.text(formatCurrencySafe(payment.amount), xPos, yPos);
      xPos += colWidths[1];
      doc.text(payment.method, xPos, yPos);
      xPos += colWidths[2];
      doc.text(payment.reference || "-", xPos, yPos);
      yPos += 5;
    });
  }

  // Notes
  if (caseData.notes) {
    yPos += 8;
    if (yPos > pageHeight - 40) {
      doc.addPage();
      yPos = margin;
    }
    addSection("Notes");
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(caseData.notes, contentWidth);
    doc.text(lines, margin, yPos);
    yPos += lines.length * 5;
  }

  // Footer / Signatures
  yPos = pageHeight - 40;
  doc.setLineWidth(0.5);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 10;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Collector", margin, yPos);
  doc.text("Supervisor", pageWidth - margin - 30, yPos);
  yPos += 15;
  doc.line(margin, yPos, margin + 60, yPos);
  doc.line(pageWidth - margin - 60, yPos, pageWidth - margin, yPos);
  yPos += 5;
  doc.text(caseData.assignedCollector, margin, yPos);
  doc.text(currentDate, pageWidth - margin - 30, pageHeight - 10, {
    align: "center",
  });

  return doc.output("blob");
}
