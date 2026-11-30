import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider, useDispatch, useSelector } from 'react-redux';
import './style.css';

const session = createSlice({
  name: 'session',
  initialState: { token: null, profile: null },
  reducers: {
    signedIn(state, action) { state.token = action.payload; },
    profileLoaded(state, action) { state.profile = action.payload; },
    signedOut() { return { token: null, profile: null }; },
  },
});
const store = configureStore({ reducer: { session: session.reducer }, devTools: false });
const { signedIn, profileLoaded, signedOut } = session.actions;
store.subscribe(() => {
  const { token, profile } = store.getState().session;
  console.info('Redux session changed', { authenticated: Boolean(token), profileLoaded: Boolean(profile) });
});

async function request(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}

function App() {
  const { token, profile } = useSelector(state => state.session);
  const dispatch = useDispatch();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const form = new FormData(event.currentTarget);
      const result = await request('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      dispatch(signedIn(result.token));
      setStatus('Signed in. The signed token is held in Redux memory.');
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadProfile() {
    setBusy(true);
    try {
      const result = await request('/api/profile', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      dispatch(profileLoaded(result));
      setStatus('The API verified the token and returned the profile.');
    } catch (error) {
      dispatch(signedOut());
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <main>
    <section aria-labelledby="title">
      <h1 id="title">Session Lab</h1>
      <p>React Redux and JSON Web Tokens</p>
      <p><strong>Session:</strong> {token ? 'Signed in' : 'Signed out'}</p>
      {!token && <form onSubmit={login}>
        <p>Demo credentials: student / demo-password</p>
        <label>Username<input name="username" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button disabled={busy}>Sign in</button>
      </form>}
      <div className="actions">
        <button disabled={busy} onClick={loadProfile}>Request protected profile</button>
        {token && <button disabled={busy} onClick={() => { dispatch(signedOut()); setStatus('Session cleared.'); }}>Sign out</button>}
      </div>
      <p role="status">{status}</p>
      {profile && <dl><dt>Username</dt><dd>{profile.username}</dd><dt>Token expires</dt><dd>{new Date(profile.expiresAt * 1000).toLocaleTimeString()}</dd></dl>}
    </section>
  </main>;
}
createRoot(document.getElementById('root')).render(<Provider store={store}><App /></Provider>);