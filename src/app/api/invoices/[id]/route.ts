import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, isAdminRole } from '@/lib/auth';
import { escapeHtml } from '@/lib/audit';
import { formatINR, formatDateTime } from '@/lib/utils';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      order: { select: { userId: true, orderNumber: true } },
      payment: { select: { provider: true, razorpayPaymentId: true, manualReference: true, status: true } },
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
  }

  if (!isAdminRole(session.user.role) && invoice.order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const items = Array.isArray(invoice.lineItems)
    ? (invoice.lineItems as Array<{ title: string; quantity: number; unitPricePaise: number; totalPaise: number }>)
    : [];

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(invoice.invoiceNumber)} — FirstFolio</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; margin: 0; padding: 40px; background: #0b0c15; color: #f1f5f9; }
    .card { max-width: 760px; margin: 0 auto; background: #121424; border: 1px solid #2b2f4c; border-radius: 16px; padding: 36px; }
    .row { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; }
    h1 { margin: 0; font-size: 26px; color: #ffffff; }
    .muted { color: #94a3b8; font-size: 13px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(16,185,129,0.16); color: #6ee7b7; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin-top: 28px; }
    th, td { padding: 12px 10px; border-bottom: 1px solid #232740; text-align: left; font-size: 13px; }
    th { color: #94a3b8; font-weight: 600; text-transform: uppercase; font-size: 11px; letter-spacing: 0.08em; }
    .right { text-align: right; }
    .total { font-size: 18px; font-weight: 700; color: #c4b5fd; }
    @media print { body { background: #fff; color: #111; } .card { background: #fff; border: 1px solid #ddd; color: #111; } .muted, th { color: #555; } h1, .total { color: #111; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="row">
      <div>
        <h1>FirstFolio Studio</h1>
        <p class="muted">Custom Portfolio Website Development Studio</p>
        <p class="muted">Order: ${escapeHtml(invoice.order.orderNumber)}</p>
      </div>
      <div style="text-align:right">
        <span class="badge">${escapeHtml(invoice.payment.status)}</span>
        <p style="font-size:18px;font-weight:700;margin:10px 0 4px;">${escapeHtml(invoice.invoiceNumber)}</p>
        <p class="muted">${escapeHtml(formatDateTime(invoice.issuedAt))}</p>
      </div>
    </div>

    <div style="margin-top:28px;padding-top:20px;border-top:1px solid #232740;">
      <p class="muted" style="margin:0 0 4px;text-transform:uppercase;font-size:11px;letter-spacing:0.08em;">Billed To</p>
      <p style="margin:0;font-weight:600;">${escapeHtml(invoice.customerName)}</p>
      <p class="muted" style="margin:4px 0 0;">${escapeHtml(invoice.customerEmail)}${invoice.customerPhone ? ` · ${escapeHtml(invoice.customerPhone)}` : ''}</p>
    </div>

    <table>
      <thead>
        <tr><th>Description</th><th class="right">Qty</th><th class="right">Amount</th></tr>
      </thead>
      <tbody>
        ${items
          .map(
            (item) => `<tr>
          <td>${escapeHtml(item.title)}</td>
          <td class="right">${item.quantity}</td>
          <td class="right">${escapeHtml(formatINR(item.totalPaise, { showDecimals: true }))}</td>
        </tr>`
          )
          .join('')}
      </tbody>
    </table>

    <div style="margin-top:20px;text-align:right;">
      <p class="muted">Subtotal: ${escapeHtml(formatINR(invoice.subtotalPaise, { showDecimals: true }))}</p>
      <p class="muted">Tax: ${escapeHtml(formatINR(invoice.taxPaise, { showDecimals: true }))}</p>
      <p class="total">Total Paid: ${escapeHtml(formatINR(invoice.amountPaidPaise, { showDecimals: true }))}</p>
      <p class="muted">Provider: ${escapeHtml(invoice.payment.provider)} ${
        invoice.payment.razorpayPaymentId
          ? `(${escapeHtml(invoice.payment.razorpayPaymentId)})`
          : invoice.payment.manualReference
          ? `(Ref: ${escapeHtml(invoice.payment.manualReference)})`
          : ''
      }</p>
    </div>

    ${invoice.notes ? `<p class="muted" style="margin-top:24px;border-top:1px solid #232740;padding-top:14px;">${escapeHtml(invoice.notes)}</p>` : ''}

    <div class="no-print" style="margin-top:28px;text-align:right;">
      <button onclick="window.print()" style="background:#7c3aed;color:#fff;border:0;padding:10px 18px;border-radius:10px;font-weight:600;cursor:pointer;">Print / Save as PDF</button>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
}
