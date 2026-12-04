import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './db.js';

try {
  await connectDB();
  const port = Number(process.env.PORT || 3000);
  createApp().listen(port, '0.0.0.0', () => console.log('Listening on port ' + port));
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
