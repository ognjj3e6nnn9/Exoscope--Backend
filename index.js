import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eaqamukyfnsijdaljurn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhcWFtdWt5Zm5zaWpkYWxqdXJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyNzQ4MDAsImV4cCI6MjA4Njg1MDgwMH0.A_jM4vIhtKlEBKqSV3b8PtORF4Plv-O9FcUP-yqMD7U';

const supabase = createClient(supabaseUrl, supabaseKey);

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const event = req.body;

    try {
      // Ubacivanje u events tabelu
      await supabase.from('events').insert([{
        type: event.event_type,
        user_email: event.customer_email,
        timestamp: event.timestamp || new Date().toISOString()
      }]);

      // Ubacivanje korisnika u users tabelu (ako ne postoji)
      if (event.customer_email) {
        await supabase.from('users').upsert([{
          email: event.customer_email
        }], { onConflict: ['email'] });
      }

      // Ubacivanje u subscriptions tabelu
      if (event.product_id) {
        await supabase.from('subscriptions').upsert([{
          user_email: event.customer_email,
          product_id: event.product_id,
          status: event.status || 'active'
        }], { onConflict: ['user_email', 'product_id'] });
      }

      res.status(200).json({ received: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to insert data' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
