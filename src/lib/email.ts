// Server only. Sends through Gmail when GMAIL_USER and GMAIL_APP_PASSWORD are set,
// otherwise through Resend (https://resend.com) when RESEND_API_KEY and EMAIL_FROM are.
// With neither, nothing is sent and callers are told so.
// Messages are plain text, so nothing a customer typed can become markup.

// Google shows an app password in groups of four; the spaces are not part of it.
const gmail = () => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  return user && pass ? { user, pass } : null;
};

export const emailReady = () => !!(gmail() || (process.env.RESEND_API_KEY && process.env.EMAIL_FROM));

export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  if (!emailReady()) {
    console.info(`Email not set up; not sent: ${subject}`);
    return false;
  }
  try {
    const auth = gmail();
    if (auth) {
      const { createTransport } = await import("nodemailer");
      const transport = createTransport({ service: "gmail", auth, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10_000 });
      // Given as an object, so an address can never be read as a list of several.
      await transport.sendMail({ from: { name: "KenCraft", address: auth.user }, to: { name: "", address: to }, subject, text });
      return true;
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error(`Email failed (${response.status}): ${subject}`);
    return response.ok;
  } catch (error) {
    // The message only: the full error can carry the sign-in details.
    console.error(`Email failed: ${subject}:`, error instanceof Error ? error.message : "unknown error");
    return false;
  }
}
