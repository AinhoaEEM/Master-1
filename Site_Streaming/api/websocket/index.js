import { WebSocketServer } from 'ws'
import * as Salon from '../models/salon.js'
import * as Utilisateur from '../models/utilisateur.js'
import * as SalonService from '../services/salonService.js'
import { idDepuisToken } from '../middlewares/auth.js'
import {
  connectes,
  salonsActifs,
  envoyer,
  diffuser,
  diffuserPresence,
  etatCourant,
  quitterSalon,
} from './hub.js'

function lireCookie(entete, nom) {
  if (!entete) return null
  for (const morceau of entete.split(';')) {
    const [cle, ...valeur] = morceau.trim().split('=')
    if (cle === nom) return decodeURIComponent(valeur.join('='))
  }
  return null
}

async function rejoindre(ws, msg) {
  const code = String(msg.code ?? '')
  const salon = await SalonService.charger(code, ws.utilisateurId)
  if (!salon || salon.interdit) {
    return envoyer(ws, { type: 'erreur', message: 'Séance introuvable ou accès refusé.' })
  }
  quitterSalon(ws)

  let room = salonsActifs.get(code)
  if (!room) {
    room = {
      participants: new Set(),
      etat: { episodeId: salon.episode_id, position: 0, enLecture: false, maj: Date.now() },
    }
    salonsActifs.set(code, room)
  }

  const u = await Utilisateur.trouverParId(ws.utilisateurId)
  ws.salonCode = code
  ws.estHote = salon.estHote
  ws.nomAffiche = u?.nom || u?.email || 'Invité'
  room.participants.add(ws)

  envoyer(ws, { type: 'etat', ...etatCourant(room), estHote: salon.estHote })
  diffuserPresence(code)
}

// Seul l'hôte pilote la lecture ; les invités la suivent
function controle(ws, msg) {
  const room = salonsActifs.get(ws.salonCode)
  if (!room || !ws.estHote) return
  const action = msg.action
  if (!['play', 'pause', 'seek', 'sync'].includes(action)) return

  room.etat.position = Math.max(0, Number(msg.position) || 0)
  room.etat.maj = Date.now()
  if (action === 'play') room.etat.enLecture = true
  if (action === 'pause') room.etat.enLecture = false
  if (action === 'sync' && typeof msg.enLecture === 'boolean') room.etat.enLecture = msg.enLecture

  diffuser(
    ws.salonCode,
    { type: 'controle', action, position: room.etat.position, enLecture: room.etat.enLecture },
    ws
  )
}

async function changerEpisode(ws, msg) {
  const room = salonsActifs.get(ws.salonCode)
  if (!room || !ws.estHote) return
  const episodeId = Number(msg.episodeId)
  if (!(await Salon.episodeDeLaSerie(ws.salonCode, episodeId))) return

  await Salon.changerEpisode(ws.salonCode, episodeId)
  room.etat = { episodeId, position: 0, enLecture: false, maj: Date.now() }
  diffuser(ws.salonCode, { type: 'episode', episodeId }, ws)
}

async function traiterMessage(ws, msg) {
  switch (msg.type) {
    case 'rejoindre':
      return rejoindre(ws, msg)
    case 'controle':
      return controle(ws, msg)
    case 'episode':
      return changerEpisode(ws, msg)
    case 'quitter':
      return quitterSalon(ws)
  }
}

export function demarrerWebSocket(serveur) {
  const wss = new WebSocketServer({ server: serveur, path: '/ws' })

  wss.on('connection', (ws, req) => {
    const uid = idDepuisToken(lireCookie(req.headers.cookie, 'session'))
    if (!uid) {
      ws.close(4401, 'Non connecté')
      return
    }
    ws.utilisateurId = uid
    ws.salonCode = null
    ws.estVivante = true

    if (!connectes.has(uid)) connectes.set(uid, new Set())
    connectes.get(uid).add(ws)

    ws.on('pong', () => { ws.estVivante = true })

    ws.on('message', (brut) => {
      let msg
      try {
        msg = JSON.parse(brut.toString())
      } catch {
        return
      }
      traiterMessage(ws, msg).catch((e) => console.error(e))
    })

    ws.on('close', () => {
      quitterSalon(ws)
      const sockets = connectes.get(uid)
      sockets?.delete(ws)
      if (sockets && sockets.size === 0) connectes.delete(uid)
    })
  })

  // Coupe les connexions mortes
  setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.estVivante) { ws.terminate(); continue }
      ws.estVivante = false
      ws.ping()
    }
  }, 30000)

  return wss
}
