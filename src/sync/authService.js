import { supabase } from './supabaseClient.js';

const emailRedirectTo = import.meta.env.VITE_EMAIL_REDIRECT_URL?.trim();
const resetRedirectTo =
  import.meta.env.VITE_RESET_PASSWORD_URL?.trim() ||
  (emailRedirectTo ? emailRedirectTo.replace(/confirm\.html$/i, 'reset-password.html') : '');

function ensureClient() {
  if (!supabase) {
    throw new Error('Supabase não configurado. Verifique o arquivo .env.');
  }
  return supabase;
}

export async function getCurrentUser() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session?.user ?? null;
}

export async function signIn(email, password) {
  const client = ensureClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(error.message);
  return data.user;
}

export async function signUp(email, password) {
  const client = ensureClient();
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    ...(emailRedirectTo ? { options: { emailRedirectTo } } : {}),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function requestPasswordReset(email) {
  const client = ensureClient();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    ...(resetRedirectTo ? { redirectTo: resetRedirectTo } : {}),
  });
  if (error) throw new Error(error.message);
}

export async function updateProfile({ displayName, avatarUrl }) {
  const client = ensureClient();
  const data = {};
  if (displayName !== undefined) data.display_name = displayName.trim();
  if (avatarUrl !== undefined) data.avatar_url = avatarUrl;

  const { data: result, error } = await client.auth.updateUser({ data });
  if (error) throw new Error(error.message);
  return result.user;
}

export async function uploadAvatar(file) {
  const client = ensureClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Você precisa estar conectado.');

  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione uma imagem válida (PNG, JPG ou WebP).');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('A foto deve ter no máximo 2 MB.');
  }

  const filePath = `${user.id}/avatar`;
  const { error: uploadError } = await client.storage
    .from('avatars')
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type,
      cacheControl: '3600',
    });

  if (uploadError) throw new Error(uploadError.message);

  const { data: publicData } = client.storage.from('avatars').getPublicUrl(filePath);
  const avatarUrl = `${publicData.publicUrl}?t=${Date.now()}`;
  return updateProfile({ avatarUrl });
}

export async function removeAvatar() {
  const client = ensureClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Você precisa estar conectado.');

  await client.storage.from('avatars').remove([`${user.id}/avatar`]);
  return updateProfile({ avatarUrl: '' });
}

export async function deleteAccount() {
  const client = ensureClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Nenhuma conta conectada.');

  // 1. Apaga todos os arquivos do usuário no Storage enquanto o token ainda é válido
  try {
    const paths = new Set([`${user.id}/avatar`]);
    const { data: files } = await client.storage.from('avatars').list(user.id, { limit: 100 });
    if (files?.length) {
      for (const f of files) {
        if (f.name) paths.add(`${user.id}/${f.name}`);
      }
    }
    await client.storage.from('avatars').remove(Array.from(paths));
  } catch {
    // Segue com a exclusão da conta mesmo se não existir nenhum arquivo no bucket
  }

  // 2. Apaga tasks, categories e o usuário no banco via RPC
  const { error } = await client.rpc('delete_own_account');
  if (error) throw new Error(error.message);

  // 3. Limpa a sessão salva no navegador/Electron
  await client.auth.signOut({ scope: 'local' });
}

export async function signOut() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export function onAuthChange(callback) {
  if (!supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
  return () => subscription.unsubscribe();
}