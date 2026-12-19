import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI missing');
  }

  // Mongoose 8 modern connect (no deprecated useNewUrlParser / useUnifiedTopology flags)
  await mongoose.connect(process.env.MONGODB_URI);

  const port = Number(process.env.PORT) || 5000;
  const app = createApp();

  app.listen(port, () => {
    console.log(`Lab 04 backend listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
