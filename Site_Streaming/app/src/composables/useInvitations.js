import { ref, watch } from 'vue'
import { utilisateur } from './useAuth'
import { getInvitations } from '../api'
import { ecouter } from './useSocket'

export const invitations = ref([])

const CLE = 'invitations-refusees'
const refusees = new Set(JSON.parse(sessionStorage.getItem(CLE) || '[]'))

function ajouter(invitation) {
  if (refusees.has(invitation.code)) return
  if (invitations.value.some((i) => i.code === invitation.code)) return
  invitations.value = [...invitations.value, invitation]
}

async function charger() {
  try {
    ;(await getInvitations()).forEach(ajouter)
  } catch {
    /* pas d'invitation chargée */
  }
}

watch(
  utilisateur,
  (u) => {
    if (u) charger()
    else invitations.value = []
  },
  { immediate: true }
)

// Invitation reçue en direct
ecouter('invitation', ajouter)

export function useInvitations() {
  function retirer(code, refuser = false) {
    invitations.value = invitations.value.filter((i) => i.code !== code)
    if (refuser) {
      refusees.add(code)
      sessionStorage.setItem(CLE, JSON.stringify([...refusees]))
    }
  }
  return { invitations, retirer }
}
