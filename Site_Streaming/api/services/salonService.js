import * as Salon from '../models/salon.js'
import * as Utilisateur from '../models/utilisateur.js'
import { notifier } from '../websocket/hub.js'

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Adresses valides, en minuscules, sans doublon ni l'adresse de l'hôte (10 maximum)
export function nettoyerEmails(liste, exclure) {
  const vus = new Set()
  for (const e of Array.isArray(liste) ? liste : []) {
    const mail = String(e).trim().toLowerCase()
    if (REGEX_EMAIL.test(mail) && mail.length <= 255 && mail !== exclure) vus.add(mail)
  }
  return [...vus].slice(0, 10)
}

// Renvoie null (introuvable ou expiré), { interdit: true } ou le salon
export async function charger(code, utilisateurId) {
  const salon = await Salon.trouverActif(code)
  if (!salon) return null

  const estHote = salon.hote_id === utilisateurId
  if (!estHote) {
    const moi = await Utilisateur.trouverParId(utilisateurId)
    const invite = await Salon.estInvite(salon.id, (moi?.email ?? '').toLowerCase())
    if (!invite) return { interdit: true }
  }
  return { ...salon, estHote }
}

// Enregistre les invitations et prévient en direct ceux qui sont connectés (le « raid »)
export async function inviter(salon, emails) {
  if (!emails.length) return
  await Salon.ajouterInvitations(salon.id, emails)
  const destinataires = await Utilisateur.trouverParEmails(emails)
  for (const u of destinataires) {
    notifier(u.id, {
      type: 'invitation',
      code: salon.code,
      hote: salon.hote_nom,
      serieId: salon.serie_id,
      serieTitre: salon.serie_titre,
    })
  }
}
