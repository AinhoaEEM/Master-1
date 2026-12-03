import * as Utilisateur from '../models/utilisateur.js'
import * as Auth from '../services/authService.js'
import { config } from '../config/index.js'
import { idUtilisateur } from '../middlewares/auth.js'

export function configGoogle(req, res) {
  res.json({ clientId: config.googleClientId || null })
}

export async function connexionGoogle(req, res) {
  if (!Auth.connexionDisponible()) {
    return res.status(503).json({ erreur: 'Connexion Google non configurée' })
  }
  const profil = await Auth.verifierGoogle(req.body.credential)
  if (!profil) return res.status(401).json({ erreur: 'Connexion Google refusée' })

  const utilisateur = await Utilisateur.enregistrerGoogle(profil)
  res.cookie('session', Auth.creerSession(utilisateur.id), Auth.optionsCookie)
  res.json(utilisateur)
}

export async function moi(req, res) {
  const id = idUtilisateur(req)
  if (!id) return res.json(null)
  res.json(await Utilisateur.trouverParId(id))
}

export function deconnexion(req, res) {
  res.clearCookie('session')
  res.json({ ok: true })
}
