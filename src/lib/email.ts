import nodemailer from "nodemailer";
import { SITE_NAME } from "@/lib/constants";

export const isSmtpConfigured =
  !!process.env.EMAIL_SERVER_HOST &&
  process.env.EMAIL_SERVER_HOST !== "smtp.example.com";

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: process.env.EMAIL_SERVER_HOST,
      port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
      secure: Number(process.env.EMAIL_SERVER_PORT ?? 587) === 465,
      auth: process.env.EMAIL_SERVER_USER
        ? {
            user: process.env.EMAIL_SERVER_USER,
            pass: process.env.EMAIL_SERVER_PASSWORD,
          }
        : undefined,
    })
  : null;

interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  logFallbackContent?: boolean;
}

/**
 * Gửi email qua SMTP và trả về kết quả để route quyết định trạng thái gửi.
 * Nội dung có token chỉ được in ra console ở môi trường phát triển; không
 * ghi liên kết xác thực/đặt lại mật khẩu vào log production.
 */
export async function sendMail({
  to,
  subject,
  html,
  text,
  logFallbackContent = true,
}: SendMailInput): Promise<boolean> {
  if (!transporter) {
    if (logFallbackContent && process.env.NODE_ENV !== "production") {
      logToConsole(to, subject, text, "Chưa cấu hình SMTP (EMAIL_SERVER_HOST)");
    } else {
      console.error("[email] SMTP chưa được cấu hình; email không thể gửi đi.");
    }
    return false;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM ?? `"${SITE_NAME}" <no-reply@example.com>`,
      to,
      subject,
      html,
      text,
    });
    return true;
  } catch (error) {
    console.error("[email] Gửi email thất bại:", error);
    if (logFallbackContent && process.env.NODE_ENV !== "production") {
      logToConsole(to, subject, text, "Gửi SMTP thất bại, xem lỗi phía trên");
    }
    return false;
  }
}

function logToConsole(
  to: string,
  subject: string,
  text: string,
  reason: string,
) {
  console.log(
    `\n📧 [DEV EMAIL — ${reason}]\nGửi tới : ${to}\nTiêu đề : ${subject}\n${"-".repeat(50)}\n${text}\n${"-".repeat(50)}\n`,
  );
}

export function buildVerificationEmail(displayName: string, verifyUrl: string) {
  const subject = `Xác thực email — ${SITE_NAME}`;
  const text = `Xin chào ${displayName},

Cảm ơn bạn đã đăng ký tài khoản ${SITE_NAME}. Vui lòng bấm vào liên kết sau để xác thực địa chỉ email:

${verifyUrl}

Liên kết có hiệu lực trong 24 giờ. Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này.`;

  const html = emailLayout(`
    <p>Xin chào <strong>${escapeHtml(displayName)}</strong>,</p>
    <p>Cảm ơn bạn đã đăng ký tài khoản <strong>${SITE_NAME}</strong>. Vui lòng bấm vào nút bên dưới để xác thực địa chỉ email của bạn:</p>
    <p style="text-align:center; margin: 32px 0;">
      <a href="${verifyUrl}" style="background:#1d7a6e;color:#ffffff;padding:12px 24px;border-radius:4px;text-decoration:none;font-weight:600;display:inline-block;">Xác thực email</a>
    </p>
    <p style="font-size:13px;color:#666;">Liên kết có hiệu lực trong 24 giờ. Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này.</p>
  `);

  return { subject, text, html };
}

export function buildPasswordResetEmail(displayName: string, resetUrl: string) {
  const subject = `Đặt lại mật khẩu — ${SITE_NAME}`;
  const text = `Xin chào ${displayName},

Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản ${SITE_NAME} của bạn. Bấm vào liên kết sau để đặt mật khẩu mới:

${resetUrl}

Liên kết có hiệu lực trong 1 giờ. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này — mật khẩu hiện tại của bạn vẫn an toàn.`;

  const html = emailLayout(`
    <p>Xin chào <strong>${escapeHtml(displayName)}</strong>,</p>
    <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <strong>${SITE_NAME}</strong> của bạn. Bấm vào nút bên dưới để đặt mật khẩu mới:</p>
    <p style="text-align:center; margin: 32px 0;">
      <a href="${resetUrl}" style="background:#1d7a6e;color:#ffffff;padding:12px 24px;border-radius:4px;text-decoration:none;font-weight:600;display:inline-block;">Đặt lại mật khẩu</a>
    </p>
    <p style="font-size:13px;color:#666;">Liên kết có hiệu lực trong 1 giờ. Nếu bạn không yêu cầu, vui lòng bỏ qua email này — mật khẩu hiện tại vẫn an toàn.</p>
  `);

  return { subject, text, html };
}

export function buildSupportTicketCreatedEmail(
  ticketReference: string,
  ticketUrl: string,
) {
  const subject = `Đã nhận yêu cầu hỗ trợ ${ticketReference} — ${SITE_NAME}`;
  const text = `Chúng tôi đã nhận yêu cầu hỗ trợ ${ticketReference}. Theo dõi trạng thái và phản hồi của quản trị viên tại:\n\n${ticketUrl}\n\nLiên kết riêng tư này có hiệu lực trong 30 ngày.`;
  const html = emailLayout(`
    <p>Chúng tôi đã nhận yêu cầu hỗ trợ <strong>${escapeHtml(ticketReference)}</strong>.</p>
    <p style="text-align:center; margin: 32px 0;">
      <a href="${escapeHtml(ticketUrl)}" style="background:#1d7a6e;color:#ffffff;padding:12px 24px;border-radius:4px;text-decoration:none;font-weight:600;display:inline-block;">Theo dõi yêu cầu</a>
    </p>
    <p style="font-size:13px;color:#666;">Liên kết riêng tư này có hiệu lực trong 30 ngày.</p>
  `);
  return { subject, text, html };
}

export function buildSupportTicketReplyEmail(
  ticketReference: string,
  reply: string,
  ticketUrl: string,
) {
  const subject = `Quản trị viên đã phản hồi yêu cầu ${ticketReference}`;
  const text = `Quản trị viên đã phản hồi yêu cầu hỗ trợ của bạn:\n\n${reply}\n\nXem toàn bộ yêu cầu tại:\n${ticketUrl}`;
  const html = emailLayout(`
    <p>Quản trị viên đã phản hồi yêu cầu hỗ trợ <strong>${escapeHtml(ticketReference)}</strong>:</p>
    <p style="white-space:pre-wrap;">${escapeHtml(reply)}</p>
    <p style="text-align:center; margin: 32px 0;">
      <a href="${escapeHtml(ticketUrl)}" style="background:#1d7a6e;color:#ffffff;padding:12px 24px;border-radius:4px;text-decoration:none;font-weight:600;display:inline-block;">Xem yêu cầu</a>
    </p>
  `);
  return { subject, text, html };
}

function emailLayout(innerHtml: string) {
  return `<!DOCTYPE html>
<html lang="vi">
  <body style="margin:0;padding:0;background:#f2f5f3;font-family:Arial,Helvetica,sans-serif;color:#16211e;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #d7ddda;border-radius:6px;padding:32px;">
            <tr>
              <td style="font-size:18px;font-weight:700;color:#1d7a6e;padding-bottom:16px;">${SITE_NAME}</td>
            </tr>
            <tr>
              <td style="font-size:14px;line-height:1.6;">${innerHtml}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
