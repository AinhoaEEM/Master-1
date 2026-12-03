import jwt from 'jsonwebtoken'
import { OAuth2Client } from 'google-auth-library'
import { config } from '../config/index.js'

const google = new OAuth2Client(config.googleClientId)

export const connexionDisponible = () => Boolean(config.googleClientId && config.jwtSecret)

// Vérifie le jeton envoyé par Google et renvoie le profil, ou null s'il est refusé
export async function verifierGoogle(credential) {
  try {
    const ticket = await google.verifyIdToken({
      idToken: credential,
      audience: config.googleClientId,
    })
    const p = ticket.getPayload()
    return { googleId: p.sub, email: p.email, nom: p.name, photo: p.picture }
  } catch {
    return null
  }
}

export function creerSession(utilisateurId) {
  return jwt.sign({ id: utilisateurId }, config.jwtSecret, { expiresIn: '30d' })
}

export const optionsCookie = {
  httpOnly: true,
  sameSite: 'lax',
  secure: config.production,
  maxAge: 30 * 24 * 3600 * 1000,
}
