function formatCurrency(amount?: number): string {
  if (amount === undefined || amount === null) return '0 UZS';
  return new Intl.NumberFormat('uz-UZ', {
    style: 'currency',
    currency: 'UZS',
  }).format(amount);
}
export function generateJobSheetHTML(caseData: any): string {
  const currentDate = new Date().toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const statusLabel =
    typeof caseData.status === 'string'
      ? caseData.status
      : (caseData.status?.code ?? caseData.status?.description ?? 'N/A');

  const nextActionDate = caseData.nextActionDate
    ? new Date(caseData.nextActionDate).toLocaleDateString('uz-UZ')
    : 'Mavjud emas';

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
      <div class="info-row"><span class="info-label">Telefon:</span><span class="info-value">${caseData.debtorPhone || 'Mavjud emas'}</span></div>
      <div class="info-row"><span class="info-label">Manzil:</span><span class="info-value">${caseData.debtorAddress || 'Mavjud emas'}</span></div>
    </div>

    <div class="card">
      <div class="section-title">Qarz ma'lumotlari</div>
      <div class="info-row"><span class="info-label">Shartnoma:</span><span class="info-value">${caseData.accountNumber}</span></div>
      <div class="info-row"><span class="info-label">Joriy balans:</span><span class="info-value text-red">${formatCurrency(caseData.currentBalance)}</span></div>
      <div class="info-row">
        <span class="info-label">Kechikish:</span>
        <span class="info-value ${
          caseData.daysPastDue > 90
            ? 'text-red'
            : caseData.daysPastDue > 30
              ? 'text-yellow'
              : 'text-green'
        }">${caseData.daysPastDue} kun</span>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="card">
      <div class="section-title">Yig'ish holati</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px;">
        <div><p class="info-label">Muhimlik</p><span class="badge ${
          caseData.priority === 'urgent'
            ? 'badge-danger'
            : caseData.priority === 'high'
              ? 'badge-warning'
              : ''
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
        .join('')}
      <div class="info-row">
        <strong>Jami:</strong>
        <strong>${formatCurrency(productsTotal)}</strong>
      </div>
    </div>
  </div>
  `
      : ''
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
      : ''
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
