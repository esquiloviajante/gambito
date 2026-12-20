(() => {
  const config = window.GAMBITO_SUPABASE_CONFIG || {};
  const sdk = window.supabase;
  const recoveryAtLoad = (() => {
    const url = new URL(location.href);
    return url.searchParams.get('gambitoRecovery') === '1'
      || new URLSearchParams(url.hash.slice(1)).get('type') === 'recovery';
  })();
  const client = config.url && config.anonKey && sdk && typeof sdk.createClient === 'function'
    ? sdk.createClient(config.url, config.anonKey, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true
        }
      })
    : null;
  let authListener = () => {};

  const requireClient = () => {
    if (!client) {
      throw new Error('Configure o projeto Supabase e confirme que a biblioteca de autenticação foi carregada.');
    }
    return client;
  };

  async function getUser() {
    const activeClient = requireClient();
    const { data, error } = await activeClient.auth.getSession();
    if (error) throw error;
    return data.session ? data.session.user : null;
  }

  async function readAllData() {
    const activeClient = requireClient();
    const rows = [];
    const pageSize = 100;

    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await activeClient
        .from('gambito_user_data')
        .select('collection,record_id,payload,client_updated_at')
        .order('collection')
        .order('record_id')
        .range(offset, offset + pageSize - 1);

      if (error) throw error;
      rows.push(...data);
      if (data.length < pageSize) return rows;
    }
  }

  async function writeData(rows) {
    const activeClient = requireClient();
    const maxBatchBytes = 480 * 1024;
    const maxRecordBytes = 256 * 1024;
    const encoder = new TextEncoder();
    let batch = [];
    let batchBytes = 0;

    async function flush() {
      if (!batch.length) return;
      const { error } = await activeClient.rpc('sync_gambito_user_data', {
        _items: batch
      });
      if (error) throw error;
      batch = [];
      batchBytes = 0;
    }

    for (const row of rows) {
      const bytes = encoder.encode(JSON.stringify(row)).length;
      if (bytes > maxRecordBytes) {
        throw new Error(`O registro ${row.collection}/${row.record_id} excede o limite de sincronização.`);
      }
      if (batch.length >= 100 || batchBytes + bytes > maxBatchBytes) await flush();
      batch.push(row);
      batchBytes += bytes;
    }
    await flush();
  }

  window.GambitoCloud = {
    configured: Boolean(client),
    configurationMessage: !config.url || !config.anonKey
      ? 'A conta Gambito e a sincronização na nuvem ainda não estão disponíveis. Suas partidas e seu progresso continuam salvos neste navegador.'
      : !client
        ? 'Não foi possível iniciar os recursos de nuvem. Você pode continuar usando o app com os dados salvos neste navegador.'
        : '',
    getUser,
    readAllData,
    isPasswordRecovery() {
      return recoveryAtLoad || new URL(location.href).searchParams.get('gambitoRecovery') === '1';
    },
    signIn(email, password) {
      return requireClient().auth.signInWithPassword({ email, password });
    },
    signOut() {
      return requireClient().auth.signOut({ scope: 'local' });
    },
    signOutLocal() {
      return requireClient().auth.signOut({ scope: 'local' });
    },
    resetPassword(email) {
      const redirect = new URL(location.href);
      redirect.hash = '';
      redirect.searchParams.set('gambitoRecovery', '1');
      return requireClient().auth.resetPasswordForEmail(email, {
        redirectTo: redirect.toString()
      });
    },
    updatePassword(password) {
      return requireClient().auth.updateUser({ password });
    },
    async deleteAccount(password) {
      const activeClient = requireClient();
      const { data, error: userError } = await activeClient.auth.getUser();
      if (userError) throw userError;
      if (!data.user || !data.user.email) {
        throw new Error('Não foi possível confirmar o e-mail da conta.');
      }

      const { error: authError } = await activeClient.auth.signInWithPassword({
        email: data.user.email,
        password
      });
      if (authError) throw authError;

      const { error } = await activeClient.rpc('delete_gambito_account');
      if (error) throw error;
      return data.user.id;
    },
    signUp(email, password) {
      return requireClient().auth.signUp({
        email,
        password,
        options: { emailRedirectTo: location.href.split('#')[0] }
      });
    },
    subscribe(callback) {
      authListener = callback;
      if (client) {
        const { data } = client.auth.onAuthStateChange((event, session) => {
          authListener(session ? session.user : null, event);
        });
        return () => data.subscription.unsubscribe();
      }
      return () => {};
    },
    writeData
  };
})();
