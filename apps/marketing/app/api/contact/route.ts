import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const payload = {
      company_name: String(body.company_name || ''),
      contact_name: String(body.contact_name || ''),
      email: String(body.email || ''),
      phone: String(body.phone || ''),
      employee_count: body.employee_count ? Number(body.employee_count) || null : null,
      message: String(body.message || ''),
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

    return Response.json({ success: true });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Request failed.' }, { status: 500 });
  }
}
