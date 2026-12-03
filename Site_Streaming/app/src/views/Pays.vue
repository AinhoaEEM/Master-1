<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSeries } from '../api'
import { listerPays, seriesDuPays } from '../utils/pays'

const route = useRoute()
const router = useRouter()

const toutes = ref([])
const charge = ref(false)
const erreur = ref('')

onMounted(async () => {
  try {
    toutes.value = await getSeries()
  } catch {
    erreur.value = 'Impossible de charger les séries.'
  } finally {
    charge.value = true
  }
})

const cle = computed(() => String(route.params.cle))
const pays = computed(() => listerPays(toutes.value).find((p) => p.cle === cle.value))
const series = computed(() => seriesDuPays(toutes.value, cle.value).filter((s) => s.affiche))
</script>

<template>
  <div class="sm-fond page">
    <button class="sm-rond retour" aria-label="Retour à l'accueil" @click="router.push('/')">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>
    </button>

    <p v-if="erreur" class="message" role="alert">{{ erreur }}</p>

    <template v-if="charge && !erreur">
      <header v-if="pays" class="entete">
        <h1>Séries – {{ pays.nom }}</h1>
        <p>{{ series.length }} série{{ series.length > 1 ? 's' : '' }}</p>
      </header>
      <p v-else class="message">Aucune série pour ce pays.</p>

      <div class="grille">
        <router-link v-for="s in series" :key="s.id" :to="`/serie/${s.id}`" class="carte">
          <img
            :src="s.affiche"
            :alt="s.titre"
            @error="$event.target.closest('a').style.display = 'none'"
          />
          <span>{{ s.titre }}</span>
        </router-link>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page {
  padding: 28px clamp(20px, 5vw, 64px) 56px;
}
.retour {
  margin-bottom: 24px;
}
.entete h1 {
  margin: 0;
  font-size: clamp(1.7rem, 3.5vw, 2.6rem);
}
.entete p {
  margin: 6px 0 28px;
  opacity: 0.8;
}
.grille {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 28px 24px;
}
.carte {
  display: block;
  color: #fff;
  text-decoration: none;
}
.carte img {
  display: block;
  width: 100%;
  aspect-ratio: 123 / 166;
  object-fit: cover;
  border: 2px solid var(--sm-bord);
  border-radius: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.carte:hover img,
.carte:focus-visible img {
  transform: translateY(-4px);
  box-shadow: 0 0 24px rgba(168, 85, 247, 0.5);
}
.carte span {
  display: block;
  margin-top: 8px;
  font-size: 0.95rem;
}
.message {
  color: #fca5a5;
}
</style>
