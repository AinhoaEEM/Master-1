import { ref, watch } from 'vue'
import { utilisateur } from './useAuth'

// Une seule connexion WebSocket pour tout le site, ouverte quand on est connecté
export const connecte = ref(false)

const ecouteurs = new Map() // type de message -> fonctions
let socket = null
let relance = null

function adresse() {
  const protocole = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${protocole}://${location.host}/ws`
}

function declencher(type, message) {
  ecouteurs.get(type)?.forEach((fn) => fn(message))
}

function ouvrir() {
  if (socket || !utilisateur.value) return
  socket = new WebSocket(adresse())

  socket.onopen = () => {
    connecte.value = true
  }
  socket.onmessage = (e) => {
    try {
      const message = JSON.parse(e.data)
      declencher(message.type, message)
    } catch {
      /* message illisible : ignoré */
    }
  }
  socket.onclose = () => {
    connecte.value = false
    socket = null
    if (utilisateur.value) relance = setTimeout(ouvrir, 2000)
  }
}

function fermer() {
  clearTimeout(relance)
  if (socket) {
    socket.onclose = null
    socket.close()
    socket = null
  }
  connecte.value = false
}

watch(utilisateur, (u) => (u ? ouvrir() : fermer()), { immediate: true })

export function envoyer(message) {
  if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
}

// Renvoie une fonction pour arrêter d'écouter
export function ecouter(type, fn) {
  if (!ecouteurs.has(type)) ecouteurs.set(type, new Set())
  ecouteurs.get(type).add(fn)
  return () => ecouteurs.get(type)?.delete(fn)
}
