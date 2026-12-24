import express from 'express';
import cors from 'cors';
import { connectDB } from './src/config/db.js';
import { authRoutes, interviewRoutes, sessionRoutes, resumeRoutes, practiceRoutes } from './src/routes/index.js';
import { env } from './src/config/env.js';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '1mb' })); // a 15-question interview with long answers

app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/practice', practiceRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Server is running!' }));
app.get('/', (req, res) => res.json({ message: 'AI Interviewer Backend API', routes: ['/api/auth', '/api/interview', '/api/sessions'] }));

// Errors raised before a route runs, such as an upload that is too big.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const tooBig = err.status === 413;
  if (!tooBig) console.error(err.message);
  return res.status(err.status || 500).json({ message: tooBig ? 'That file is too large. The limit is 5 MB.' : 'Something went wrong' });
});

const startServer = async () => {
  await connectDB();
  console.log('✅ MongoDB connected');

  const PORT = env.PORT || 5000;
  app.listen(PORT, () => console.log(`✅ Server on port ${PORT}`));
};

startServer().catch((err) => {
  console.error('❌ Server start failed:', err.message);
  process.exit(1);
});