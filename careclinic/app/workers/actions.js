"use server";

import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function createWorker({ email, password, name }) {
  const trimmedEmail = email?.trim();
  const trimmedName = name?.trim();

  if (!trimmedEmail || !password || !trimmedName) {
    return { error: "All fields are required" };
  }

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.admin.createUser({
      email: trimmedEmail,
      password,
      email_confirm: true,
    });

  if (authError) {
    return { error: authError.message };
  }

  const { error: dbError } = await supabaseAdmin.from("users").insert({
    id: authData.user.id,
    name: trimmedName,
    email: trimmedEmail,
    role: "worker",
  });

  if (dbError) {
    return { error: dbError.message };
  }

  return { success: true };
}
