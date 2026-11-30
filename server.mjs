import express from 'express';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';

const app = express();
const key = randomBytes(32);
const issuer = 'comp3123-lab';
app.use(express.json({ limit: '4kb' }));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body ?? {};
  if (username !== 'student' || password !== 'demo-password') {
    return res.status(401).json({ message: 'Invalid demo credentials.' });
  }
  const token = jwt.sign({}, key, { subject: username, issuer, algorithm: 'HS256', expiresIn: '5m' });
  res.set('Cache-Control', 'no-store').json({ token });
});

app.get('/api/profile', (req, res) => {
  const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  try {
    const claims = jwt.verify(token, key, { issuer, algorithms: ['HS256'] });
    res.set('Cache-Control', 'no-store').json({ username: claims.sub, expiresAt: claims.exp });
  } catch {
    res.status(401).json({ message: 'A valid, unexpired token is required.' });
  }
});

app.listen(3001, '127.0.0.1', () => console.log('Demo API listening on port 3001'));