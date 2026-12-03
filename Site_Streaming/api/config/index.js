import 'dotenv/config'

// Toutes les variables d'environnement sont lues ici, une seule fois
export const config = {
  port: Number(process.env.PORT) || 3001,
  production: process.env.NODE_ENV === 'production',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  jwtSecret: process.env.JWT_SECRET,
}

if (!config.googleClientId || !config.jwtSecret) {
  console.warn('⚠ GOOGLE_CLIENT_ID ou JWT_SECRET manquant dans .env : la connexion est désactivée.')
}
