// État en mémoire des connexions et des séances « Regarder ensemble »

export const connectes = new Map()     // id utilisateur -> sockets ouvertes
export const salonsActifs = new Map()  // code -> { participants, etat }

export function envoyer(ws, msg) {
  if (ws.readyState === 1) ws.send(JSON.stringify(msg))
}

// Message à toutes les connexions d'un utilisateur (ex. invitation reçue)
export function notifier(utilisateurId, msg) {
  for (const ws of connectes.get(utilisateurId) ?? []) envoyer(ws, msg)
}

// Message à tous les participants d'une séance
export function diffuser(code, msg, sauf = null) {
  const salon = salonsActifs.get(code)
  if (!salon) return
  for (const ws of salon.participants) {
    if (ws !== sauf) envoyer(ws, msg)
  }
}

export function diffuserPresence(code) {
  const salon = salonsActifs.get(code)
  if (!salon) return
  const participants = [...new Set([...salon.participants].map((ws) => ws.nomAffiche))]
  diffuser(code, { type: 'presence', participants })
}

// Position actuelle de la lecture (si elle tourne, on ajoute le temps écoulé)
export function etatCourant(salon) {
  const e = salon.etat
  const position = e.enLecture ? e.position + (Date.now() - e.maj) / 1000 : e.position
  return { episodeId: e.episodeId, position, enLecture: e.enLecture }
}

export function quitterSalon(ws) {
  const code = ws.salonCode
  if (!code) return
  ws.salonCode = null
  const salon = salonsActifs.get(code)
  if (!salon) return
  salon.participants.delete(ws)
  if (salon.participants.size === 0) salonsActifs.delete(code)
  else diffuserPresence(code)
}
