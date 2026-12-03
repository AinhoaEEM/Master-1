<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSerie, getEpisode, enregistrerPosition } from '../api'
import { utilisateur } from '../composables/useAuth'
import MenuDeroulant from '../components/MenuDeroulant.vue'

const route = useRoute()
const router = useRouter()

const serie = ref(null)
const detail = ref(null) // audios, sous-titres, position de reprise de l'épisode choisi
const saisonChoisie = ref(null)
const episodeId = ref(null)
const langueAudio = ref('')
const erreur = ref('')
const video = ref(null)

// ---------------------------------------------------------------- Saisons / épisodes
const episodes = computed(() => serie.value?.episodes ?? [])

const saisons = computed(() =>
  [...new Set(episodes.value.map((e) => e.saison))].sort((a, b) => a - b)
)

const episodesSaison = computed(() =>
  episodes.value
    .filter((e) => e.saison === saisonChoisie.value)
    .sort((a, b) => a.numero - b.numero)
)

const episodeCourant = computed(() => episodes.value.find((e) => e.id === episodeId.value))

const elementsSaisons = computed(() =>
  saisons.value.map((n) => ({ valeur: n, texte: `Saison ${n}` }))
)

const elementsEpisodes = computed(() =>
  episodesSaison.value.map((e) => ({
    valeur: e.id,
    texte: e.titre ? `Épisode ${e.numero} – ${e.titre}` : `Épisode ${e.numero}`,
  }))
)

async function chargerEpisode() {
  erreur.value = ''
  try {
    detail.value = await getEpisode(episodeId.value)
    langueAudio.value = detail.value.audios[0]?.langue ?? ''
  } catch {
    detail.value = null
    erreur.value = "Impossible de charger cet épisode."
  }
}

async function choisirEpisode(id) {
  if (id === episodeId.value) return
  sauvegarder(true) // enregistre la position de l'épisode qu'on quitte
  episodeId.value = id
  router.replace({ query: { episode: id } })
  await chargerEpisode()
}

function choisirSaison(numero) {
  if (numero === saisonChoisie.value) return
  saisonChoisie.value = numero
  const premier = episodesSaison.value[0]
  if (premier) choisirEpisode(premier.id)
}

onMounted(async () => {
  try {
    serie.value = await getSerie(route.params.id)
  } catch {
    erreur.value = 'Série introuvable.'
    return
  }
  if (!episodes.value.length) {
    erreur.value = 'Aucun épisode disponible pour cette série.'
    return
  }
  // Épisode demandé dans l'adresse (historique), sinon le premier
  const demande = Number(route.query.episode)
  const depart = episodes.value.find((e) => e.id === demande) ?? episodes.value[0]
  saisonChoisie.value = depart.saison
  episodeId.value = depart.id
  await chargerEpisode()
})

// ---------------------------------------------------------------- Lecture
const urlVideo = computed(
  () => detail.value?.audios.find((a) => a.langue === langueAudio.value)?.url_video
)

const CODES = { Anglais: 'en', Français: 'fr', Espagnol: 'es' }

// Changement de langue audio : on garde la position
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
    if (reprendreLecture.value) v.play().catch(() => {})
    changementLangue.value = false
    return
  }
  // Reprise là où l'utilisateur s'était arrêté
  const p = detail.value.position_secondes
  if (p > 0 && p < v.duration - 10) v.currentTime = p
}

// Sauvegarde de la position (historique), au plus toutes les 10 secondes
let derniereSauvegarde = 0
function sauvegarder(force = false) {
  const v = video.value
  if (!utilisateur.value || !detail.value || !v || !v.duration) return
  const maintenant = Date.now()
  if (!force && maintenant - derniereSauvegarde < 10000) return
  derniereSauvegarde = maintenant
  enregistrerPosition(detail.value.id, Math.floor(v.currentTime), Math.floor(v.duration)).catch(() => {})
}

onBeforeUnmount(() => sauvegarder(true))
</script>

<template>
  <div class="sm-fond page">
    <router-link :to="`/serie/${route.params.id}`" class="retour">&larr; Retour à la série</router-link>

    <p v-if="erreur" class="message" role="alert">{{ erreur }}</p>

    <template v-if="serie && episodeCourant">
      <h1>{{ serie.titre }}</h1>
      <p class="infos">
        Saison {{ episodeCourant.saison }} • Épisode {{ episodeCourant.numero }}<span v-if="episodeCourant.titre"> – {{ episodeCourant.titre }}</span>
      </p>

      <div class="choix">
        <MenuDeroulant
          :libelle="`Saison ${saisonChoisie}`"
          :elements="elementsSaisons"
          :model-value="saisonChoisie"
          @update:model-value="choisirSaison"
        />
        <MenuDeroulant
          :libelle="`Épisode ${episodeCourant.numero}`"
          :elements="elementsEpisodes"
          :model-value="episodeId"
          @update:model-value="choisirEpisode"
        />
      </div>

      <template v-if="detail">
        <video
          v-if="urlVideo"
          :key="urlVideo"
          ref="video"
          class="lecteur"
          :src="urlVideo"
          controls
          @loadedmetadata="apresChargement"
          @timeupdate="sauvegarder()"
          @pause="sauvegarder(true)"
          @ended="sauvegarder(true)"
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
    </template>

    <p v-else-if="!erreur">Chargement…</p>
  </div>
</template>

<style scoped>
.page {
  padding: 28px clamp(20px, 5vw, 64px) 48px;
}
.retour {
  color: var(--sm-violet-clair);
  text-decoration: none;
}
h1 {
  margin: 18px 0 4px;
}
.infos {
  margin: 0;
  opacity: 0.8;
}
.choix {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 20px;
}
.lecteur {
  display: block;
  width: min(100%, 960px);
  aspect-ratio: 16 / 9;
  margin-top: 20px;
  background: #000;
  border: 2px solid var(--sm-bord);
  border-radius: 16px;
}
.langues {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
}
.message {
  color: #fca5a5;
}
</style>
