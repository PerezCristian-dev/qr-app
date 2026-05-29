const APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID!;
const API_KEY = process.env.ONESIGNAL_REST_API_KEY!;

export interface EmailArgs {
  to: string;
  subject: string;
  htmlBody: string;
}

export async function sendEmail(args: EmailArgs): Promise<void> {
  if (!APP_ID || !API_KEY) {
    console.warn('[onesignal] NEXT_PUBLIC_ONESIGNAL_APP_ID or ONESIGNAL_REST_API_KEY not set — skipping email');
    return;
  }

  const res = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${API_KEY}`,
    },
    body: JSON.stringify({
      app_id: APP_ID,
      email_subject: args.subject,
      email_body: args.htmlBody,
      include_email_tokens: [args.to],
      email_from_name: process.env.ONESIGNAL_EMAIL_FROM_NAME ?? 'Mesero',
      email_from_address: process.env.ONESIGNAL_EMAIL_FROM,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OneSignal email failed: ${res.status} ${err}`);
  }
}
