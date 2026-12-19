import "server-only";
import { Resend } from "resend";
import { getAppUrl, getEmailFrom, hasEmail } from "./config";
import { formatUgx } from "./format";
import {
  ORDER_STATUS_DESCRIPTIONS,
  ORDER_STATUS_LABELS,
  type OrderStatusValue,
} from "./order-status";
import type { StoreSettingsData } from "./settings";

export type EmailOrderItem = {
  productName: string;
  variantName: string;
  quantity: number;
  lineTotal: number;
};

export type EmailOrder = {
  id: string;
  orderNumber: string;
  statusToken: string;
  status: OrderStatusValue;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  deliveryZoneName: string;
  deliveryArea: string;
  deliveryAddress: string;
  deliveryLandmark?: string | null;
  customerNote?: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: Date | string;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  items: EmailOrderItem[];
};

type EmailSettings = Pick<
  StoreSettingsData,
  | "supportEmail"
  | "supportPhone"
  | "ownerAlertEmail"
  | "mtnInstructions"
  | "airtelInstructions"
  | "freeDeliveryThreshold"
>;

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function multiline(value: string) {
  return escapeHtml(value).replaceAll("\n", "<br />");
}

function paymentMethodLabel(method?: string | null) {
  if (method === "MTN_MOMO") return "MTN Mobile Money";
  if (method === "AIRTEL_MONEY") return "Airtel Money";
  return "Mobile money";
}

function orderStatusUrl(order: EmailOrder) {
  return `${getAppUrl()}/order/${order.statusToken}`;
}

function emailShell(options: {
  kicker: string;
  title: string;
  intro: string;
  content: string;
  supportEmail: string;
  supportPhone: string;
}) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(options.title)}</title>
  </head>
  <body style="margin:0;background:#f5eff9;padding:28px 12px;font-family:Arial,Helvetica,sans-serif;color:#261333;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e8ddf2;">
      <div style="background:#2b103f;padding:28px 32px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#d8bcec;font-weight:700;">M.A.K Beauty Care</div>
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.15;margin-top:8px;">${escapeHtml(options.title)}</div>
      </div>
      <div style="padding:30px 32px;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:700;color:#6e3a95;margin-bottom:8px;">${escapeHtml(options.kicker)}</div>
        <p style="margin:0 0 22px;font-size:16px;line-height:1.65;color:#261333;">${escapeHtml(options.intro)}</p>
        ${options.content}
        <hr style="border:none;border-top:1px solid #eee5f5;margin:28px 0;" />
        <p style="margin:0;font-size:13px;line-height:1.65;color:#6f637d;">
          Need a hand? Email <a href="mailto:${escapeHtml(options.supportEmail)}" style="color:#54217a;">${escapeHtml(options.supportEmail)}</a> or call ${escapeHtml(options.supportPhone)}.
        </p>
      </div>
      <div style="background:#fbf8ff;padding:18px 32px;font-size:12px;line-height:1.6;color:#81748d;">
        M.A.K Beauty Care · Kampala, Uganda · This is a transactional message about your order.
      </div>
    </div>
  </body>
</html>`;
}

function summaryBlock(order: EmailOrder) {
  const rows = order.items
    .map(
      (item) => `<tr>
        <td style="padding:8px 0;font-size:14px;color:#261333;">${escapeHtml(item.productName)}<br /><span style="color:#81748d;font-size:12px;">${escapeHtml(item.variantName)} × ${item.quantity}</span></td>
        <td style="padding:8px 0;font-size:14px;color:#261333;text-align:right;white-space:nowrap;">${escapeHtml(formatUgx(item.lineTotal))}</td>
      </tr>`,
    )
    .join("");

  return `<div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
      ${rows}
      <tr><td style="border-top:1px solid #eee5f5;padding:12px 0 4px;font-size:13px;color:#6f637d;">Subtotal</td><td style="border-top:1px solid #eee5f5;padding:12px 0 4px;font-size:13px;color:#6f637d;text-align:right;">${escapeHtml(formatUgx(order.subtotal))}</td></tr>
      <tr><td style="padding:4px 0;font-size:13px;color:#6f637d;">Delivery — ${escapeHtml(order.deliveryZoneName)}</td><td style="padding:4px 0;font-size:13px;color:#6f637d;text-align:right;">${order.deliveryFee === 0 ? "Free" : escapeHtml(formatUgx(order.deliveryFee))}</td></tr>
      <tr><td style="padding:10px 0 0;font-size:16px;font-weight:700;color:#261333;">Total</td><td style="padding:10px 0 0;font-size:16px;font-weight:700;color:#261333;text-align:right;">${escapeHtml(formatUgx(order.total))}</td></tr>
    </table>
    <div style="margin-top:18px;padding:16px 18px;border-radius:16px;background:#f8f3fc;font-size:13px;line-height:1.6;color:#4a3760;">
      <strong style="color:#2b103f;">Delivering to</strong><br />
      ${escapeHtml(order.contactName)} · ${escapeHtml(order.contactPhone)}<br />
      ${escapeHtml(order.deliveryAddress)}, ${escapeHtml(order.deliveryArea)}<br />
      ${escapeHtml(order.deliveryZoneName)}
      ${order.customerNote ? `<br /><span style="color:#81748d;">Note: ${escapeHtml(order.customerNote)}</span>` : ""}
    </div>
  </div>`;
}

function cta(url: string, label: string) {
  return `<div style="margin:24px 0 4px;"><a href="${escapeHtml(url)}" style="display:inline-block;background:#4c1b70;color:#ffffff;text-decoration:none;padding:13px 22px;border-radius:999px;font-size:14px;font-weight:700;">${escapeHtml(label)}</a></div>`;
}

function paymentInstructionBlock(settings: EmailSettings) {
  return `<div style="margin-top:22px;">
    <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:700;color:#6e3a95;margin-bottom:8px;">How to pay</div>
    <div style="padding:16px 18px;border-radius:16px;background:#fbf8ff;border:1px solid #e8ddf2;font-size:14px;line-height:1.65;color:#382346;">
      <strong>MTN Mobile Money</strong><br />${multiline(settings.mtnInstructions)}
    </div>
    <div style="margin-top:10px;padding:16px 18px;border-radius:16px;background:#fbf8ff;border:1px solid #e8ddf2;font-size:14px;line-height:1.65;color:#382346;">
      <strong>Airtel Money</strong><br />${multiline(settings.airtelInstructions)}
    </div>
    <p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#6f637d;">After paying, open your order page and submit the transaction reference from your payment message. A receipt image is optional.</p>
  </div>`;
}

async function sendEmail(options: { to: string; subject: string; html: string }) {
  if (!hasEmail()) {
    console.info(`[email skipped — RESEND_API_KEY not configured] ${options.subject}`);
    return;
  }
  if (!options.to || !options.to.includes("@")) {
    console.warn(`[email skipped — invalid recipient] ${options.subject}`);
    return;
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const result = await resend.emails.send({
      from: getEmailFrom(),
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    if (result.error) {
      console.error(`[email failed] ${options.subject}: ${result.error.message}`);
    }
  } catch (error) {
    console.error(`[email failed] ${options.subject}`, error);
  }
}

function contentForCustomer(order: EmailOrder, settings: EmailSettings, extra?: string) {
  return `${extra ?? ""}
    ${summaryBlock(order)}
    ${order.status === "AWAITING_PAYMENT" ? paymentInstructionBlock(settings) : ""}
    ${cta(orderStatusUrl(order), "View your order")}
    <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#81748d;">Order ${escapeHtml(order.orderNumber)} · ${escapeHtml(ORDER_STATUS_LABELS[order.status])}</p>`;
}

export async function sendCustomerOrderEmail(order: EmailOrder, settings: EmailSettings) {
  const description = ORDER_STATUS_DESCRIPTIONS[order.status];
  const html = emailShell({
    kicker: `Order ${order.orderNumber}`,
    title:
      order.status === "PENDING_CONFIRMATION"
        ? "We’ve got your order"
        : order.status === "AWAITING_PAYMENT"
          ? "Your order is confirmed"
          : `Your order is ${ORDER_STATUS_LABELS[order.status].toLowerCase()}`,
    intro: `Hi ${order.contactName}, ${description.charAt(0).toLowerCase()}${description.slice(1)}`,
    content: contentForCustomer(order, settings),
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
  });
  await sendEmail({
    to: order.contactEmail,
    subject:
      order.status === "PENDING_CONFIRMATION"
        ? `We’ve received your M.A.K order ${order.orderNumber}`
        : `M.A.K order ${order.orderNumber}: ${ORDER_STATUS_LABELS[order.status]}`,
    html,
  });
}

export async function sendNewOrderAlertToOwner(order: EmailOrder, settings: EmailSettings) {
  const recipient = settings.ownerAlertEmail?.trim() || settings.supportEmail;
  const html = emailShell({
    kicker: "New order",
    title: "A new order needs your attention",
    intro: `A new order for ${order.contactName} has been placed and is waiting for confirmation.`,
    content: `<div>
      <div style="padding:16px 18px;border-radius:16px;background:#f8f3fc;font-size:14px;line-height:1.7;color:#382346;margin-bottom:18px;">
        <strong>${escapeHtml(order.orderNumber)}</strong><br />
        ${escapeHtml(order.contactName)} · ${escapeHtml(order.contactEmail)} · ${escapeHtml(order.contactPhone)}
      </div>
      ${summaryBlock(order)}
      ${cta(`${getAppUrl()}/admin/orders/${order.id}`, "Open in the dashboard")}
    </div>`,
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
  });
  await sendEmail({
    to: recipient,
    subject: `New M.A.K order ${order.orderNumber} — confirm and request payment`,
    html,
  });
}

export async function sendPaymentSubmittedEmails(order: EmailOrder, settings: EmailSettings) {
  const method = paymentMethodLabel(order.paymentMethod);
  const reference = order.paymentReference ?? "";
  const owner = settings.ownerAlertEmail?.trim() || settings.supportEmail;

  const customerHtml = emailShell({
    kicker: `Order ${order.orderNumber}`,
    title: "Payment details received",
    intro: `Thank you, ${order.contactName}. We’ve received your ${method} details and will verify them shortly.`,
    content: contentForCustomer(
      order,
      settings,
      `<div style="padding:16px 18px;border-radius:16px;background:#f8f3fc;font-size:14px;line-height:1.7;color:#382346;">
        <strong>Submitted details</strong><br />${escapeHtml(method)}<br />Reference: ${escapeHtml(reference)}
      </div>`,
    ),
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
  });

  await sendEmail({
    to: order.contactEmail,
    subject: `Payment details received for M.A.K order ${order.orderNumber}`,
    html: customerHtml,
  });

  const ownerHtml = emailShell({
    kicker: "Payment to verify",
    title: `${order.orderNumber} has a payment reference`,
    intro: `${order.contactName} submitted a ${method} transaction reference for verification.`,
    content: `<div style="padding:16px 18px;border-radius:16px;background:#f8f3fc;font-size:14px;line-height:1.7;color:#382346;margin-bottom:18px;">
        <strong>${escapeHtml(method)}</strong><br />Reference: ${escapeHtml(reference)}<br />
        Total: ${escapeHtml(formatUgx(order.total))}
      </div>
      ${summaryBlock(order)}
      ${cta(`${getAppUrl()}/admin/orders/${order.id}`, "Review payment in the dashboard")}`,
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
  });

  await sendEmail({
    to: owner,
    subject: `Payment submitted for ${order.orderNumber} — ${reference}`,
    html: ownerHtml,
  });
}
