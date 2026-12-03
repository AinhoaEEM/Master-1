import * as Episode from '../models/episode.js'
import * as Historique from '../models/historique.js'
import { idUtilisateur } from '../middlewares/auth.js'

export async function detail(req, res) {
  const id = Number(req.params.id)
  const episode = await Episode.trouverAvecSerie(id)
  if (!episode) return res.status(404).json({ erreur: 'Épisode introuvable' })

  const [audios, sous_titres] = await Promise.all([Episode.audios(id), Episode.sousTitres(id)])

  // Position de reprise de l'utilisateur connecté
  const uid = idUtilisateur(req)
  const position_secondes = uid ? await Historique.positionDe(uid, id) : 0

  res.json({ ...episode, audios, sous_titres, position_secondes })
}
