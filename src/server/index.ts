import { env } from './config/env.js';
import { buildApp } from './app.js';
import { authService } from './services/auth.service.js';

const start = async () => {
  const app = await buildApp();

  try {
    await authService.ensureSuperadmin();
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    console.log(`Server running on http://localhost:${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
