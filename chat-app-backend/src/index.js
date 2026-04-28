import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import threadRoutes from './routes/threads.js';
import chatRoutes from './routes/chat.js';
import uploadRoutes from './routes/upload.js';

const app = express();
const PORT = process.env.PORT ?? 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.use('/api', threadRoutes);
app.use('/api', chatRoutes);
app.use('/api', uploadRoutes);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
