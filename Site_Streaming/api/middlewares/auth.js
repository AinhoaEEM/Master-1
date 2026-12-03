import jwt from 'jsonwebtoken'
import { config } from '../config/index.js'

export function idDepuisToken(token) {
  if (!token || !config.jwtSecret) return null
  try {
    return jwt.verify(token, config.jwtSecret).id
  } catch {
    return null
  }
}

export function idUtilisateur(req) {
  return idDepuisToken(req.cookies.session)
}

// Bloque la route si l'utilisateur n'est pas connecté
export function exigerConnexion(req, res, next) {
  const id = idUtilisateur(req)
  if (!id) return res.status(401).json({ erreur: 'Non connecté' })
  req.utilisateurId = id
  next()
}
