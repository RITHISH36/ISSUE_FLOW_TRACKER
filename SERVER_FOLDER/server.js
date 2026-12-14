require('dotenv').config();
const express = require('express');
const ConnectedDB = require('./Config/db');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const issueRoutes = require('./routes/issueRoutes');
const commentRoutes = require('./routes/commentRoutes');

const allowedOrigins = new Set([
  'http://localhost:5173',
  process.env.FRONTEND_URL,
].filter(Boolean));

if (
  typeof process.env.JWT_SECRET !== 'string' ||
  Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32
) {
  throw new Error('JWT_SECRET must be configured with at least 32 bytes.');
}

const app = express();
app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  }

  if (req.method === 'OPTIONS') {
    return res.status(origin && !allowedOrigins.has(origin) ? 403 : 204).end();
  }

  return next();
});
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api', commentRoutes);

const PORT = process.env.PORT || 5000;

ConnectedDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});
