import { randomBytes } from 'crypto'
import * as Salon from '../models/salon.js'
import * as Episode from '../models/episode.js'
import * as Utilisateur from '../models/utilisateur.js'
import * as SalonService from '../services/salonService.js'
import { diffuser, salonsActifs } from '../websocket/hub.js'

export async function creer(req, res) {
  const episodeId = Number(req.body.episodeId)
  const episode = await Episode.trouverAvecSerie(episodeId)
  if (!episode) return res.status(404).json({ erreur: 'Épisode introuvable' })

  const moi = await Utilisateur.trouverParId(req.utilisateurId)
  const emails = SalonService.nettoyerEmails(req.body.emails, (moi.email ?? '').toLowerCase())
  const code = randomBytes(5).toString('hex')

  const id = await Salon.creer({ code, hoteId: req.utilisateurId, episodeId })
  await SalonService.inviter(
    {
      id,
      code,
      hote_nom: moi.nom || moi.email,
      serie_id: episode.serie_id,
      serie_titre: episode.serie_titre,
    },
    emails
  )
  res.json({ code })
}

// Invitations en attente de l'utilisateur connecté
export async function invitations(req, res) {
  const moi = await Utilisateur.trouverParId(req.utilisateurId)
  const rows = await Salon.invitationsPour((moi?.email ?? '').toLowerCase())
  res.json(
    rows.map((r) => ({
      code: r.code,
      hote: r.hote_nom || r.hote_email,
      serieId: r.serie_id,
      serieTitre: r.serie_titre,
    }))
  )
}

export async function detail(req, res) {
  const salon = await SalonService.charger(req.params.code, req.utilisateurId)
  if (!salon) return res.status(404).json({ erreur: 'Séance introuvable ou terminée' })
  if (salon.interdit) return res.status(403).json({ erreur: 'Séance réservée aux invités' })
  res.json({
    code: salon.code,
    estHote: salon.estHote,
    hote: salon.hote_nom || salon.hote_email,
    serieId: salon.serie_id,
    serieTitre: salon.serie_titre,
    episodeId: salon.episode_id,
  })
}

export async function inviter(req, res) {
  const salon = await SalonService.charger(req.params.code, req.utilisateurId)
  if (!salon) return res.status(404).json({ erreur: 'Séance introuvable ou terminée' })
  if (salon.interdit || !salon.estHote) return res.status(403).json({ erreur: "Réservé à l'hôte" })

  const emails = SalonService.nettoyerEmails(req.body.emails, (salon.hote_email ?? '').toLowerCase())
  await SalonService.inviter({ ...salon, hote_nom: salon.hote_nom || salon.hote_email }, emails)
  res.json({ ok: true })
}

export async function fermer(req, res) {
  const salon = await SalonService.charger(req.params.code, req.utilisateurId)
  if (!salon) return res.status(404).json({ erreur: 'Séance introuvable ou terminée' })
  if (salon.interdit || !salon.estHote) return res.status(403).json({ erreur: "Réservé à l'hôte" })

  await Salon.fermer(salon.id)
  diffuser(salon.code, { type: 'ferme' })
  salonsActifs.delete(salon.code)
  res.json({ ok: true })
}
