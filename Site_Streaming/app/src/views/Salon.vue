<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSalon, getSerie, getEpisode, inviterSalon, fermerSalon } from '../api'
import { envoyer, ecouter, connecte } from '../composables/useSocket'
import MenuDeroulant from '../components/MenuDeroulant.vue'
import InviterModal from '../components/InviterModal.vue'

const route = useRoute()
const router = useRouter()
const code = String(route.params.code)

const salon = ref(null)
const serie = ref(null)
const detail = ref(null)
const episodeId = ref(null)
const saisonChoisie = ref(null)
const langueAudio = ref('')
const participants = ref([])
const estHote = ref(false)
const erreur = ref('')
const info = ref('')
const pret = ref(false)
const lectureBloquee = ref(false)
const lienCopie = ref(false)
const modaleOuverte = ref(false)
const invitationEnCours = ref(false)
const video = ref(null)

let etatEnAttente = null
let derniereSync = 0
const desabonnements = []

// ---------------------------------------------------------------- Saisons / épisodes
const episodes = computed(() => serie.value?.episodes ?? [])
const saisons = computed(() => [...new Set(episodes.value.map((e) => e.saison))].sort((a, b) => a - b))
const episodesSaison = computed(() =>
  episodes.value.filter((e) => e.saison === saisonChoisie.value).sort((a, b) => a.numero - b.numero)
)
const episodeCourant = computed(() => episodes.value.find((e) => e.id === episodeId.value))

const elementsSaisons = computed(() => saisons.value.map((n) => ({ valeur: n, texte: `Saison ${n}` })))
const elementsEpisodes = computed(() =>
  episodesSaison.value.map((e) => ({
    valeur: e.id,
    texte: e.titre ? `Épisode ${e.numero} – ${e.titre}` : `Épisode ${e.numero}`,
  }))
)

async function chargerEpisode(id) {
  episodeId.value = id
  const ep = episodes.value.find((e) => e.id === id)
  if (ep) saisonChoisie.value = ep.saison
  try {
    detail.value = await getEpisode(id)
    langueAudio.value = detail.value.audios[0]?.langue ?? ''
  } catch {
    detail.value = null
    erreur.value = 'Impossible de charger cet épisode.'
  }
}

// Seul l'hôte change d'épisode : les invités suivent
function choisirEpisode(id) {
  if (!estHote.value || id === episodeId.value) return
  etatEnAttente = null
  envoyer({ type: 'episode', episodeId: id })
  chargerEpisode(id)
}

function choisirSaison(numero) {
  if (!estHote.value || numero === saisonChoisie.value) return
  saisonChoisie.value = numero
  const premier = episodesSaison.value[0]
  if (premier) choisirEpisode(premier.id)
}

// ---------------------------------------------------------------- Lecture synchronisée
const urlVideo = computed(
  () => detail.value?.audios.find((a) => a.langue === langueAudio.value)?.url_video
)

const CODES = { Anglais: 'en', Français: 'fr', Espagnol: 'es' }

function tenterLecture() {
  const v = video.value
  if (!v) return
  v.play()
    .then(() => { lectureBloquee.value = false })
    .catch(() => { lectureBloquee.value = true })
}

function appliquer(position, enLecture, forcerPosition = false) {
  const v = video.value
  if (!v) {
    etatEnAttente = { position, enLecture }
    return
  }
  if (forcerPosition || Math.abs(v.currentTime - position) > 2) v.currentTime = position
  if (enLecture) {
    if (v.paused) tenterLecture()
  } else if (!v.paused) {
    v.pause()
  }
}

// Changement de langue audio : choix personnel, la position est conservée
const changementLangue = ref(false)
const reprise = ref(0)
const reprendreLecture = ref(false)

function changerLangue(langue) {
  if (video.value) {
    reprise.value = video.value.currentTime
    reprendreLecture.value = !video.value.paused
    changementLangue.value = true
  }
  langueAudio.value = langue
}

function apresChargement() {
  const v = video.value
  if (!v) return
  if (changementLangue.value) {
    v.currentTime = reprise.value
    if (reprendreLecture.value) tenterLecture()
    changementLangue.value = false
    return
  }
  if (etatEnAttente) {
    appliquer(etatEnAttente.position, etatEnAttente.enLecture, true)
    etatEnAttente = null
  }
}

// L'hôte envoie ses gestes aux invités
function envoyerControle(action) {
  const v = video.value
  if (!estHote.value || !v) return
  envoyer({ type: 'controle', action, position: v.currentTime, enLecture: !v.paused })
}

function pendantLecture() {
  if (!estHote.value || !video.value || video.value.paused) return
  const maintenant = Date.now()
  if (maintenant - derniereSync < 5000) return
  derniereSync = maintenant
  envoyerControle('sync')
}

// ---------------------------------------------------------------- Messages du serveur
function rejoindre() {
  envoyer({ type: 'rejoindre', code })
}

async function surEtat(m) {
  estHote.value = m.estHote
  if (m.episodeId !== episodeId.value || !detail.value) {
    etatEnAttente = { position: m.position, enLecture: m.enLecture }
    await chargerEpisode(m.episodeId)
  } else {
    appliquer(m.position, m.enLecture, true)
  }
}

function surControle(m) {
  if (estHote.value) return
  if (m.action === 'sync') appliquer(m.position, m.enLecture, false)
  else appliquer(m.position, m.enLecture, true)
}

async function surEpisode(m) {
  etatEnAttente = { position: 0, enLecture: false }
  await chargerEpisode(m.episodeId)
}

watch(connecte, (c) => {
  if (c && pret.value) rejoindre()
})

onMounted(async () => {
  try {
    salon.value = await getSalon(code)
  } catch (e) {
    erreur.value =
      e.status === 403 ? 'Cette séance est réservée aux personnes invitées.' : 'Séance introuvable ou terminée.'
    return
  }
  estHote.value = salon.value.estHote

  try {
    serie.value = await getSerie(salon.value.serieId)
  } catch {
    erreur.value = 'Série introuvable.'
    return
  }

  desabonnements.push(
    ecouter('etat', surEtat),
    ecouter('controle', surControle),
    ecouter('episode', surEpisode),
    ecouter('presence', (m) => { participants.value = m.participants }),
    ecouter('ferme', () => { erreur.value = "L'hôte a mis fin à la séance." }),
    ecouter('erreur', (m) => { erreur.value = m.message })
  )
  pret.value = true
  if (connecte.value) rejoindre()
})

onBeforeUnmount(() => {
  envoyer({ type: 'quitter' })
  desabonnements.forEach((arreter) => arreter())
})

// ---------------------------------------------------------------- Actions
function quitter() {
  router.push(salon.value ? `/serie/${salon.value.serieId}` : '/')
}

async function terminer() {
  if (!window.confirm('Mettre fin à la séance pour tout le monde ?')) return
  try {
    await fermerSalon(code)
  } catch {
    /* la séance expirera d'elle-même */
  }
  quitter()
}

async function inviter(emails) {
  invitationEnCours.value = true
  try {
    await inviterSalon(code, emails)
    modaleOuverte.value = false
    info.value = emails.length > 1 ? 'Invitations envoyées.' : 'Invitation envoyée.'
    setTimeout(() => { info.value = '' }, 4000)
  } catch {
    info.value = "Impossible d'envoyer l'invitation."
  } finally {
    invitationEnCours.value = false
  }
}

async function copierLien() {
  try {
    await navigator.clipboard.writeText(`${location.origin}/salon/${code}`)
    lienCopie.value = true
    setTimeout(() => { lienCopie.value = false }, 2500)
  } catch {
    info.value = 'Copie impossible depuis ce navigateur.'
  }
}
</script>

<template>
  <div class="sm-fond page">
    <button class="sm-rond retour" aria-label="Quitter la séance" @click="quitter">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>
    </button>

    <div v-if="erreur" class="erreur" role="alert">
      <p>{{ erreur }}</p>
      <router-link to="/" class="sm-btn">Retour à l'accueil</router-link>
    </div>

    <template v-else-if="salon && serie">
      <header class="entete">
        <p class="etiquette">Regarder ensemble</p>
        <h1>{{ serie.titre }}</h1>
        <p v-if="episodeCourant" class="infos">
          Saison {{ episodeCourant.saison }} • Épisode {{ episodeCourant.numero }}<span v-if="episodeCourant.titre"> – {{ episodeCourant.titre }}</span>
        </p>
        <p class="presence">
          <span v-if="participants.length">Dans la séance : {{ participants.join(', ') }}</span>
          <span v-else>Connexion à la séance…</span>
        </p>
        <p v-if="!connecte" class="alerte" role="status">Connexion perdue, reconnexion en cours…</p>
      </header>

      <div v-if="estHote" class="barre">
        <MenuDeroulant
          v-if="saisons.length"
          :libelle="`Saison ${saisonChoisie}`"
          :elements="elementsSaisons"
          :model-value="saisonChoisie"
          @update:model-value="choisirSaison"
        />
        <MenuDeroulant
          v-if="episodeCourant"
          :libelle="`Épisode ${episodeCourant.numero}`"
          :elements="elementsEpisodes"
          :model-value="episodeId"
          @update:model-value="choisirEpisode"
        />
        <button class="sm-btn" @click="modaleOuverte = true">Inviter quelqu'un</button>
        <button class="sm-btn" @click="copierLien">{{ lienCopie ? 'Lien copié ✓' : 'Copier le lien' }}</button>
        <button class="sm-btn" @click="terminer">Terminer la séance</button>
      </div>
      <div v-else class="barre">
        <p class="texte-invite">
          {{ salon.hote }} choisit l'épisode et contrôle la lecture, tu la suis automatiquement.
        </p>
        <button class="sm-btn" @click="rejoindre">Resynchroniser</button>
        <button class="sm-btn" @click="quitter">Quitter</button>
      </div>

      <p v-if="info" class="info" role="status">{{ info }}</p>

      <template v-if="detail">
        <div class="zone">
          <video
            v-if="urlVideo"
            :key="urlVideo"
            ref="video"
            class="lecteur"
            :src="urlVideo"
            controls
            @loadedmetadata="apresChargement"
            @play="envoyerControle('play')"
            @pause="envoyerControle('pause')"
            @seeked="envoyerControle('seek')"
            @timeupdate="pendantLecture"
          >
            <track
              v-for="st in detail.sous_titres"
              :key="st.langue"
              kind="subtitles"
              :label="st.langue"
              :srclang="CODES[st.langue]"
              :src="st.url_vtt"
            />
          </video>
          <p v-else>Aucune vidéo disponible pour cet épisode.</p>

          <div v-if="lectureBloquee" class="bloque" role="alert">
            <p>Ton navigateur bloque le lancement automatique.</p>
            <button class="sm-btn sm-btn--plein" @click="tenterLecture">Activer la lecture synchronisée</button>
          </div>
        </div>

        <div v-if="detail.audios.length > 1" class="langues">
          <span>Audio :</span>
          <button
            v-for="a in detail.audios"
            :key="a.langue"
            class="sm-btn"
            :class="{ 'sm-btn--plein': a.langue === langueAudio }"
            @click="changerLangue(a.langue)"
          >{{ a.langue }}</button>
        </div>
      </template>

      <InviterModal
        :ouvert="modaleOuverte"
        titre="Inviter quelqu'un"
        bouton="Envoyer l'invitation"
        :occupe="invitationEnCours"
        @fermer="modaleOuverte = false"
        @valider="inviter"
      />
    </template>

    <p v-else>Chargement…</p>
  </div>
</template>

<style scoped>
.page {
  padding: 28px clamp(20px, 5vw, 64px) 48px;
}
.retour {
  margin-bottom: 20px;
}
.etiquette {
  margin: 0 0 4px;
  color: var(--sm-violet-clair);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
h1 {
  margin: 0 0 4px;
}
.infos {
  margin: 0;
  opacity: 0.8;
}
.presence {
  margin: 10px 0 0;
  color: var(--sm-violet-clair);
}
.alerte {
  margin: 8px 0 0;
  color: #fcd34d;
}
.barre {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 20px;
}
.texte-invite {
  flex: 1 1 260px;
  margin: 0;
  opacity: 0.85;
}
.info {
  margin: 14px 0 0;
  color: #86efac;
}
.zone {
  position: relative;
  width: min(100%, 960px);
  margin-top: 20px;
}
.lecteur {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  border: 2px solid var(--sm-bord);
  border-radius: 16px;
}
.bloque {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 16px;
}
.bloque p {
  margin: 0;
}
.langues {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
}
.erreur {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  color: #fca5a5;
}
.erreur p {
  margin: 0;
}
</style>
