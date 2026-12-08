import { formatEtb } from './format-etb.js';

export interface OrderConfirmationData {
  id: number;
  customer: string;
  restaurantName: string;
  lines: {
    quantity: number;
    name: string;
    priceSantim: number;
  }[];
  totalSantim: number;
  area: string;
  appUrl: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderOrderConfirmedHtml(order: OrderConfirmationData): string {
  const lines = order.lines
    .map(
      (line) => `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #eee">
            ${line.quantity} × ${escapeHtml(line.name)}
          </td>
          <td style="padding:8px;text-align:right;border-bottom:1px solid #eee">
            ${formatEtb(line.priceSantim * line.quantity)}
          </td>
        </tr>
      `,
    )
    .join('');

  const trackingUrl = `${order.appUrl.replace(/\/$/, '')}/orders/${order.id}`;

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Your order is confirmed</title>
      </head>
      <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,sans-serif;color:#222">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center">
              <table role="presentation" width="600" cellspacing="0" cellpadding="20"
                style="max-width:600px;background:#fff;border-radius:8px">
                <tr>
                  <td>
                    <h2 style="margin-top:0">Addis Eats</h2>
                    <h1>Your order is confirmed</h1>

                    <p>Selam ${escapeHtml(order.customer)},</p>

                    <p>
                      <strong>${escapeHtml(order.restaurantName)}</strong>
                      has your order and is preparing it.
                    </p>

                    <table width="100%" cellspacing="0" cellpadding="0">
                      ${lines}
                      <tr>
                        <td style="padding:12px 8px"><strong>Total</strong></td>
                        <td style="padding:12px 8px;text-align:right">
                          <strong>${formatEtb(order.totalSantim)}</strong>
                        </td>
                      </tr>
                    </table>

                    <p>
                      Delivering to ${escapeHtml(order.area)}.
                      Order #${order.id}.
                    </p>

                    <p>
                      <a href="${escapeHtml(trackingUrl)}"
                        style="display:inline-block;padding:12px 20px;background:#222;color:#fff;text-decoration:none;border-radius:4px">
                        Track this order
                      </a>
                    </p>

                    <hr>
                    <p>Thank you for ordering with Addis Eats.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

export function renderOrderConfirmedText(order: OrderConfirmationData): string {
  const lines = order.lines
    .map(
      (line) =>
        `${line.quantity} x ${line.name} ${formatEtb(
          line.priceSantim * line.quantity,
        )}`,
    )
    .join('\n');

  const trackingUrl = `${order.appUrl.replace(/\/$/, '')}/orders/${order.id}`;

  return `Your order is confirmed

Selam ${order.customer},

${order.restaurantName} has your order and is preparing it.

${lines}

Total: ${formatEtb(order.totalSantim)}

Delivering to ${order.area}. Order #${order.id}.

Track this order:
${trackingUrl}

Thank you for ordering with Addis Eats.`;
}
