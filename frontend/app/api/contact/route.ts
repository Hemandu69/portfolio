import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Tiny, intentionally dumb contact endpoint.
// validate -> send email via SMTP -> return success.
// No auth, no database, no admin panel.

// Built once per warm server process and reused (pooled + kept alive) instead
// of paying a full TCP+TLS+AUTH handshake on every submission. The explicit
// timeouts turn a stalled SMTP host into a fast error instead of a
// multi-minute hang (nodemailer's connection/greeting/socket defaults are
// minutes long).
let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    pool: true,
    maxConnections: 3,
    maxMessages: 100,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
  return transporter;
}

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !message.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const { SMTP_USER, CONTACT_TO } = process.env;
    const mailer = getTransporter();

    if (!mailer || !CONTACT_TO) {
      console.error("Contact form: SMTP env vars are not configured.");
      return NextResponse.json(
        { error: "Mail is not configured yet." },
        { status: 500 }
      );
    }

    await mailer.sendMail({
      from: `"Hemandu.com" <${SMTP_USER}>`,
      to: CONTACT_TO,
      replyTo: email,
      subject: `New message from ${name} via hemandu.com`,
      text: message,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to send." }, { status: 500 });
  }
}
