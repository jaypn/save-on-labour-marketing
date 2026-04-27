import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const services = String(body.services || '');
    const baseMessage = String(body.message || '');
    const fullMessage = services
      ? `Services requested: ${services}${baseMessage ? `\n\n${baseMessage}` : ''}`
      : baseMessage;

    const payload = {
      company_name: String(body.company_name || ''),
      contact_name: String(body.contact_name || ''),
      email: String(body.email || ''),
      phone: String(body.phone || ''),
      employee_count: body.employee_count ? Number(body.employee_count) || null : null,
      message: fullMessage,
    };

    if (!payload.company_name || !payload.contact_name || !payload.email) {
      return Response.json({ error: 'Company, contact name, and email are required.' }, { status: 400 });
    }

    if (!url || !key) {
      return Response.json(
        { error: 'Missing SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY.' },
        { status: 500 }
      );
    }

    const supabase = createClient(url, key);
    await supabase.from('marketing_leads').insert(payload);

    // Send notification email if Resend is configured
    const resendKey = process.env.RESEND_API_KEY;
    const notifyTo = process.env.NOTIFICATION_TO_EMAIL;
    const notifyFrom = process.env.NOTIFICATION_FROM_EMAIL || 'noreply@saveonlabourconcrete.com';

    if (resendKey && resendKey !== 'your_resend_api_key_here' && notifyTo) {
      try {
        const resend = new Resend(resendKey);
        await resend.emails.send({
          from: notifyFrom,
          to: notifyTo,
          subject: `New Quote Request from ${payload.company_name}`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
              <div style="background:#facc15;border-radius:12px;padding:16px 24px;margin-bottom:24px">
                <h1 style="margin:0;font-size:22px;color:#000">New Quote Request</h1>
                <p style="margin:4px 0 0;font-size:14px;color:#333">Save On Labour Concrete Ltd — Marketing Website</p>
              </div>

              <table style="width:100%;border-collapse:collapse;font-size:15px">
                <tr><td style="padding:8px 0;color:#555;width:140px">Company</td><td style="padding:8px 0;font-weight:600">${payload.company_name}</td></tr>
                <tr><td style="padding:8px 0;color:#555">Contact</td><td style="padding:8px 0">${payload.contact_name}</td></tr>
                <tr><td style="padding:8px 0;color:#555">Email</td><td style="padding:8px 0"><a href="mailto:${payload.email}" style="color:#2563eb">${payload.email}</a></td></tr>
                <tr><td style="padding:8px 0;color:#555">Phone</td><td style="padding:8px 0">${payload.phone || '—'}</td></tr>
              </table>

              ${payload.message ? `
              <div style="margin-top:20px;background:#f8fafc;border-radius:8px;padding:16px">
                <p style="margin:0 0 8px;font-size:13px;font-weight:600;text-transform:uppercase;color:#64748b;letter-spacing:0.05em">Message / Services</p>
                <p style="margin:0;font-size:15px;white-space:pre-wrap;color:#1e293b">${payload.message}</p>
              </div>` : ''}

              <p style="margin-top:24px;font-size:13px;color:#94a3b8">
                Received ${new Date().toLocaleString('en-CA', { dateStyle: 'full', timeStyle: 'short' })}
              </p>
            </div>
          `,
        });
      } catch (emailErr) {
        // Email failure should not block the submission success response
        console.error('Notification email failed:', emailErr);
      }
    }

    return Response.json({ success: true });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Request failed.' }, { status: 500 });
  }
}
