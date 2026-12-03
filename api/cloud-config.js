// Vercel Serverless Function: exposes public Supabase client credentials configured via Vercel Environment Variables.
// Note: SUPABASE_ANON_KEY is intentionally a public client key; access control is enforced by Supabase RLS.
module.exports = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
        url: (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, ''),
        anonKey: (process.env.SUPABASE_ANON_KEY || '').trim()
    });
};
