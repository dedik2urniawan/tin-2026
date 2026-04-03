import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      email, password,
      full_name, address, gender, institution, kta_number, phone,
      subject, presentation_type, publication_type, publication_target
    } = body;

    if (!email || !password || !full_name || !subject) {
      return new Response(JSON.stringify({ error: 'Field wajib tidak lengkap' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Coba memverifikasi apakah akun dengan email ini ada lewat signIn.
    // Jika auth berhasil, maka dia merupakan user exist dengan password valid.
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
    );
    const { data: signInData, error: signInErr } = await supabaseClient.auth.signInWithPassword({ email, password });

    let userId: string;
    let isExistingAccount = false;

    if (signInData?.user) {
      userId = signInData.user.id;
      isExistingAccount = true;

      // Cek apakah sudah terdaftar sebagai CFP
      const { data: existingCFP } = await supabaseAdmin
        .from('cfp_users').select('id').eq('id', userId).maybeSingle();

      if (existingCFP) {
        return new Response(JSON.stringify({
          success: true,
          already_cfp: true,
          session: signInData.session,
          user: { id: userId, email }
        }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      // Berikan akses app_metadata untuk role baru
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        app_metadata: { role: 'cfp_participant', has_event: true, has_cfp: true },
        user_metadata: { ...signInData.user.user_metadata, has_cfp: true }
      });

    } else {
      // Jika login gagal (entah invalid login credentials atau belum terdaftar)
      // Kita coba create account. Jika gagal karena "email exists", artinya password salah.
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // Auto confirm
        app_metadata: { role: 'cfp_participant', has_cfp: true },
        user_metadata: { full_name, role: 'cfp_participant', has_cfp: true }
      });

      if (authError) {
        // Cek jika error terjadi karena email sudah ada
        if (authError.message.includes('already been registered') || (authError as any).status === 422) {
            return new Response(JSON.stringify({
              error: 'Email ini sudah terdaftar sebagai peserta Event. Gunakan password akun Event Anda untuk mendaftarkan CFP.'
            }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        return new Response(JSON.stringify({ error: authError.message || 'Gagal membuat akun auth' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      if (!authData.user) {
        return new Response(JSON.stringify({ error: 'Gagal membuat akun' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      userId = authData.user.id;
    }

    // Insert profilenya ke tabel cfp_users
    const { error: cfpError } = await supabaseAdmin.from('cfp_users').insert({
      id: userId,
      full_name,
      address: address || null,
      gender: gender || null,
      institution: institution || null,
      kta_number: kta_number || null,
      phone: phone || null,
      subject,
      presentation_type: presentation_type || null,
      publication_type: publication_type || null,
      publication_target: publication_target || null,
    });

    if (cfpError) {
      if (!isExistingAccount) {
        // Rollback pembuatan user auth jika ini akun baru
        await supabaseAdmin.auth.admin.deleteUser(userId);
      }
      return new Response(JSON.stringify({ error: 'Gagal menyimpan profil CFP: ' + cfpError.message }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Coba sign in secara manual agar dapet token yang full active
    const { data: finalSignInData, error: finalSignInError } = await supabaseClient.auth.signInWithPassword({ email, password });

    if (finalSignInError) {
      return new Response(JSON.stringify({ error: 'Akun terdaftar, namun gagal sign-in otomatis: ' + finalSignInError.message }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      is_existing_account: isExistingAccount,
      session: finalSignInData.session,
      user: { id: userId, email }
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
