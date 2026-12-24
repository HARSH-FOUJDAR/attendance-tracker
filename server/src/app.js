import express from 'express';
import cors from 'cors';
import auth from './routes/auth.js';
import attendance from './routes/attendance.js';
import admin from './routes/admin.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', auth);
app.use('/api/attendance', attendance);
app.use('/api/admin', admin);

app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.status && err.status < 500) return res.status(err.status).json({ message: 'Bad request' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

export default app;
