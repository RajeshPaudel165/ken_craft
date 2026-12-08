// Server only. Sends through Resend (https://resend.com) when RESEND_API_KEY and
// EMAIL_FROM are set. Without them nothing is sent and callers are told so.
// Messages are plain text, so nothing a customer typed can become markup.

export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`Email not set up; not sent: ${subject}`);
    return false;
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error(`Email failed (${response.status}): ${subject}`);
    return response.ok;
  } catch (error) {
    console.error(`Email failed: ${subject}`, error);
    return false;
  }
}
