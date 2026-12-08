(() => {
  const config = window.GAMBITO_SUPABASE_CONFIG || {};
  const sdk = window.supabase;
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
    const maxBatchBytes = 512 * 1024;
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
      if (bytes > maxBatchBytes) {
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
      ? 'Configure a URL e a chave pública do Supabase em supabase-config.js para ativar contas.'
      : !client
        ? 'Não foi possível carregar o cliente Supabase. Verifique a conexão e recarregue o app.'
        : '',
    getUser,
    readAllData,
    signIn(email, password) {
      return requireClient().auth.signInWithPassword({ email, password });
    },
    signOut() {
      return requireClient().auth.signOut();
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
