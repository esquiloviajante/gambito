const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'cloud.js'), 'utf8');

function createCloud(href = 'https://gambito.example/profile#/perfil', reauthError = null) {
  const calls = [];
  const client = {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'user-1', email: 'player@example.test' } } }, error: null }),
      getUser: async () => ({ data: { user: { id: 'user-1', email: 'player@example.test' } }, error: null }),
      signInWithPassword: async credentials => { calls.push(['reauth', credentials]); return { error: reauthError }; },
      resetPasswordForEmail: async (email, options) => { calls.push(['reset', email, options]); return { error: null }; },
      updateUser: async attributes => { calls.push(['update', attributes]); return { error: null }; },
      signOut: async options => { calls.push(['signout', options]); return { error: null }; }
    },
    rpc: async (name, args) => { calls.push(['rpc', name, args]); return { error: null }; }
  };
  const context = {
    TextEncoder,
    URL,
    URLSearchParams,
    location: { href },
    window: {
      GAMBITO_SUPABASE_CONFIG: { url: 'https://project.supabase.co', anonKey: 'public-key' },
      supabase: { createClient: () => client }
    }
  };
  vm.runInNewContext(source, context);
  return { cloud: context.window.GambitoCloud, calls };
}

test('password recovery redirects to the app route and updates credentials', async () => {
  const { cloud, calls } = createCloud();

  await cloud.resetPassword('player@example.test');
  await cloud.updatePassword('a-new-password');

  assert.equal(calls[0][0], 'reset');
  assert.equal(calls[0][1], 'player@example.test');
  assert.equal(calls[0][2].redirectTo, 'https://gambito.example/profile?gambitoRecovery=1');
  assert.equal(calls[1][0], 'update');
  assert.equal(calls[1][1].password, 'a-new-password');
});

test('password recovery is detected after the auth client consumes the URL fragment', () => {
  const { cloud } = createCloud('https://gambito.example/profile?gambitoRecovery=1#access_token=token&type=recovery');

  assert.equal(cloud.isPasswordRecovery(), true);
});

test('account deletion reauthenticates before invoking the server-side delete function', async () => {
  const { cloud, calls } = createCloud();

  assert.equal(await cloud.deleteAccount('current-password'), 'user-1');
  assert.equal(calls[0][0], 'reauth');
  assert.equal(calls[0][1].email, 'player@example.test');
  assert.equal(calls[0][1].password, 'current-password');
  assert.equal(calls[1][0], 'rpc');
  assert.equal(calls[1][1], 'delete_gambito_account');
});

test('account deletion does not invoke the server function when reauthentication fails', async () => {
  const { cloud, calls } = createCloud(undefined, new Error('invalid password'));

  await assert.rejects(cloud.deleteAccount('wrong-password'), /invalid password/);
  assert.equal(calls.some(call => call[0] === 'rpc'), false);
});

test('cloud writes are split into bounded batches', async () => {
  const { cloud, calls } = createCloud();
  const rows = Array.from({ length: 3 }, (_, index) => ({
    collection: 'games',
    record_id: `game-${index}`,
    payload: { id: `game-${index}`, pgn: 'x'.repeat(200000) },
    client_updated_at: 1
  }));

  await cloud.writeData(rows);

  const batches = calls.filter(call => call[0] === 'rpc').map(call => call[2]._items);
  assert.deepEqual(batches.map(batch => batch.length), [2, 1]);
  assert.ok(batches.every(batch => Buffer.byteLength(JSON.stringify(batch)) <= 480 * 1024));
});

test('a single oversized record is rejected before upload', async () => {
  const { cloud, calls } = createCloud();

  await assert.rejects(
    cloud.writeData([{
      collection: 'games',
      record_id: 'large',
      payload: { id: 'large', pgn: 'x'.repeat(300000) },
      client_updated_at: 1
    }]),
    /excede o limite/
  );
  assert.equal(calls.length, 0);
});
