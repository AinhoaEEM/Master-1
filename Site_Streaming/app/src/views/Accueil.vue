<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { getSeries, getTop } from '../api'
import { useAuth } from '../composables/useAuth'
import { listerPays } from '../utils/pays'

const router = useRouter()
const { utilisateur, deconnexion } = useAuth()

// Données venant de la base (via l'API)
const top = ref([])
const toutes = ref([])
const erreur = ref('')

onMounted(async () => {
  document.addEventListener('click', clicDehors)
  document.addEventListener('keydown', toucheEchap)
  try {
    const [t, s] = await Promise.all([getTop(), getSeries()])
    top.value = t
    toutes.value = s
  } catch {
    erreur.value = 'Impossible de charger les séries.'
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('click', clicDehors)
  document.removeEventListener('keydown', toucheEchap)
})

// Top séries (3, numérotées)
const topSeries = computed(() =>
  top.value
    .filter((s) => s.banniere || s.affiche)
    .map((s, i) => ({ ...s, rang: i + 1 }))
)

// Rangée « Series », filtrée par la recherche
const requete = ref('')
const series = computed(() => {
  const q = requete.value.trim().toLowerCase()
  return toutes.value.filter((s) => s.affiche && s.titre.toLowerCase().includes(q))
})

// Pays producteurs (menu en haut à gauche)
const pays = computed(() => listerPays(toutes.value))

// Carrousel
const carousel = ref(null)
function defiler(sens) {
  const el = carousel.value
  if (!el) return
  el.scrollBy({ left: sens * el.clientWidth * 0.8, behavior: 'smooth' })
}

// Menus
const menuPaysOuvert = ref(false)
const menuProfilOuvert = ref(false)
const rechercheOuverte = ref(false)
const profil = ref(null)

function clicDehors(e) {
  if (profil.value && !profil.value.contains(e.target)) menuProfilOuvert.value = false
}
function toucheEchap(e) {
  if (e.key === 'Escape') {
    menuProfilOuvert.value = false
    menuPaysOuvert.value = false
  }
}

async function seDeconnecter() {
  menuProfilOuvert.value = false
  await deconnexion()
}

function ouvrirSerie(id) {
  router.push(`/serie/${id}`)
}
function basculerRecherche() {
  rechercheOuverte.value = !rechercheOuverte.value
  if (!rechercheOuverte.value) requete.value = ''
}
</script>

<template>
  <div class="accueil">
    <!-- En-tête -->
    <header class="entete">
      <div class="entete__gauche">
        <button
          class="btn-menu"
          aria-label="Afficher les pays producteurs"
          @click="menuPaysOuvert = true"
        >
          <span></span><span></span><span></span>
        </button>
        <button class="btn-icone" aria-label="Rechercher" @click="basculerRecherche">
          <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <line x1="15.5" y1="15.5" x2="21" y2="21" />
          </svg>
        </button>
        <input
          v-if="rechercheOuverte"
          v-model="requete"
          class="recherche"
          type="search"
          placeholder="Rechercher une série"
          aria-label="Rechercher une série"
          autofocus
        />
      </div>

      <h1 class="logo">StreamMe</h1>

      <div ref="profil" class="profil">
        <button
          class="btn-icone btn-profil"
          aria-haspopup="menu"
          :aria-expanded="menuProfilOuvert"
          aria-label="Menu du compte"
          @click="menuProfilOuvert = !menuProfilOuvert"
        >
          <img
            v-if="utilisateur?.photo"
            class="avatar"
            :src="utilisateur.photo"
            alt=""
            referrerpolicy="no-referrer"
          />
          <svg v-else viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
            <circle cx="12" cy="7.5" r="4.5" />
            <path d="M3 21c0-5 4-8 9-8s9 3 9 8z" />
          </svg>
        </button>

        <div v-if="menuProfilOuvert" class="profil__menu" role="menu">
          <p v-if="utilisateur" class="profil__nom">{{ utilisateur.nom || utilisateur.email }}</p>
          <router-link to="/" role="menuitem" @click="menuProfilOuvert = false">Accueil</router-link>
          <router-link to="/favoris" role="menuitem" @click="menuProfilOuvert = false">Favoris</router-link>
          <router-link to="/historique" role="menuitem" @click="menuProfilOuvert = false">Historique</router-link>
          <hr />
          <button v-if="utilisateur" class="profil__lien" role="menuitem" @click="seDeconnecter">Se déconnecter</button>
          <router-link v-else to="/connexion" role="menuitem" @click="menuProfilOuvert = false">Se connecter</router-link>
        </div>
      </div>
    </header>

    <!-- Menu latéral : pays producteurs -->
    <div v-if="menuPaysOuvert" class="voile" @click="menuPaysOuvert = false"></div>
    <nav v-if="menuPaysOuvert" class="menu" aria-label="Pays producteurs">
      <button class="menu__fermer" aria-label="Fermer le menu" @click="menuPaysOuvert = false">&times;</button>
      <h2 class="menu__titre">Pays producteurs</h2>
      <p v-if="!pays.length" class="menu__vide">Aucun pays disponible.</p>
      <router-link
        v-for="p in pays"
        :key="p.cle"
        :to="`/pays/${p.cle}`"
        class="menu__pays"
        @click="menuPaysOuvert = false"
      >
        <span>{{ p.nom }}</span>
        <span class="menu__nombre">{{ p.nombre }}</span>
      </router-link>
    </nav>

    <main>
      <!-- Top séries -->
      <section v-if="!requete && topSeries.length" class="bloc">
        <h2 class="bloc__titre">Top séries</h2>
        <div class="top">
          <button class="fleche fleche--gauche" aria-label="Précédent" @click="defiler(-1)">&#8592;</button>
          <div ref="carousel" class="top__piste">
            <article
              v-for="s in topSeries"
              :key="s.id"
              class="top__item"
              tabindex="0"
              role="link"
              @click="ouvrirSerie(s.id)"
              @keydown.enter="ouvrirSerie(s.id)"
            >
              <span class="top__rang" aria-hidden="true">{{ s.rang }}</span>
              <img
                :src="s.banniere || s.affiche"
                :alt="`${s.rang}. ${s.titre}`"
                @error="$event.target.closest('article').style.display = 'none'"
              />
            </article>
          </div>
          <button class="fleche fleche--droite" aria-label="Suivant" @click="defiler(1)">&#8594;</button>
        </div>
      </section>

      <!-- Séries -->
      <section v-if="series.length || requete || erreur" class="bloc bloc--series">
        <h2 class="bloc__titre">Series</h2>
        <p v-if="erreur" class="vide">{{ erreur }}</p>
        <p v-else-if="!series.length" class="vide">Aucune série trouvée.</p>
        <div class="series">
          <router-link
            v-for="s in series"
            :key="s.id"
            :to="`/serie/${s.id}`"
            class="series__item"
          >
            <img
              :src="s.affiche"
              :alt="s.titre"
              @error="$event.target.closest('a').style.display = 'none'"
            />
          </router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kaushan+Script&display=swap');

.accueil {
  --u: calc(100vw / 996); /* unité = largeur du cadre Figma (996 px) */
  --violet: #8a2be2;
  --violet-clair: #c77dff;
  --fond: #0b0014;
  min-height: 100vh;
  color: #fff;
  font-family: 'Inter', system-ui, sans-serif;
  background:
    radial-gradient(ellipse 60% 40% at 0% 0%, #5b12b8 0%, transparent 70%),
    radial-gradient(ellipse 60% 50% at 100% 100%, #7a1fe0 0%, transparent 70%),
    var(--fond);
}

/* En-tête */
.entete {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 24px 0 0;
  height: 100px;
}
.entete__gauche {
  display: flex;
  align-items: center;
  gap: 16px;
}
.btn-menu {
  width: 88px;
  height: 100px;
  background: #000;
  border: 0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 7px;
}
.btn-menu span {
  width: 34px;
  height: 5px;
  border-radius: 3px;
  background: linear-gradient(90deg, var(--violet), var(--violet-clair));
}
.btn-icone {
  background: none;
  border: 0;
  color: var(--violet-clair);
  cursor: pointer;
  padding: 0;
  display: grid;
  place-items: center;
}
.recherche {
  width: min(220px, 22vw);
  padding: 8px 12px;
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid var(--violet-clair);
  border-radius: 4px;
  font: inherit;
}
.recherche::placeholder {
  color: rgba(255, 255, 255, 0.6);
}
.logo {
  margin: 0;
  font-family: 'Kaushan Script', cursive;
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  font-weight: 400;
  color: #fff;
  text-shadow: 0 0 18px var(--violet), 0 0 4px var(--violet-clair);
  transform: rotate(-3deg);
}

/* Menu latéral : pays */
.voile {
  position: fixed;
  inset: 0;
  z-index: 10;
  background: rgba(0, 0, 0, 0.6);
}
.menu {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 11;
  width: min(300px, 82vw);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
  background: #000;
  border-right: 1px solid var(--violet);
}
.menu__titre {
  margin: 0 0 14px;
  font-size: 1.3rem;
}
.menu__vide {
  margin: 0;
  opacity: 0.7;
}
.menu__pays {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  color: #fff;
  font-size: 1.1rem;
  text-decoration: none;
  border-radius: 10px;
}
.menu__pays:hover,
.menu__pays:focus-visible {
  background: rgba(138, 43, 226, 0.3);
  outline: none;
}
.menu__nombre {
  min-width: 26px;
  padding: 2px 8px;
  font-size: 0.85rem;
  text-align: center;
  background: rgba(199, 125, 255, 0.25);
  border-radius: 999px;
}
.menu__fermer {
  align-self: flex-end;
  background: none;
  border: 0;
  color: #fff;
  font-size: 2rem;
  line-height: 1;
  cursor: pointer;
}

/* Menu du compte */
.profil {
  position: relative;
  justify-self: end;
}
.avatar {
  width: 44px;
  height: 44px;
  object-fit: cover;
  border: 2px solid var(--violet-clair);
  border-radius: 50%;
}
.profil__menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 12;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 220px;
  padding: 10px;
  background: #12091f;
  border: 1px solid var(--violet);
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
}
.profil__nom {
  margin: 0;
  padding: 6px 12px 10px;
  font-size: 0.9rem;
  word-break: break-word;
  opacity: 0.8;
}
.profil__menu a,
.profil__lien {
  display: block;
  padding: 10px 12px;
  color: #fff;
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: 10px;
}
.profil__menu a:hover,
.profil__lien:hover,
.profil__menu a:focus-visible,
.profil__lien:focus-visible {
  background: rgba(138, 43, 226, 0.3);
  outline: none;
}
.profil__menu hr {
  width: 100%;
  margin: 6px 0;
  border: 0;
  border-top: 1px solid rgba(168, 85, 247, 0.4);
}

/* Blocs */
.bloc {
  padding: 0;
}
.bloc--series {
  margin-top: calc(34 * var(--u));
}
.bloc__titre {
  margin: 0 0 calc(8 * var(--u)) calc(35 * var(--u));
  font-size: max(14px, calc(14 * var(--u)));
  font-weight: 700;
}
.vide {
  margin: 0 0 12px calc(35 * var(--u));
}

/* Top séries */
.top {
  position: relative;
}
.top__piste {
  display: flex;
  gap: calc(42 * var(--u));
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding: 0 0 0 calc(46 * var(--u));
}
.top__piste::-webkit-scrollbar {
  display: none;
}
.top__item {
  position: relative;
  flex: 0 0 calc(372 * var(--u));
  height: calc(205 * var(--u));
  scroll-snap-align: start;
  scroll-margin-left: calc(46 * var(--u));
  cursor: pointer;
}
.top__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.top__rang {
  position: absolute;
  left: calc(-27 * var(--u));
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  font-size: calc(280 * var(--u));
  font-weight: 800;
  line-height: 1;
  color: rgba(255, 255, 255, 0.08);
  -webkit-text-stroke: calc(3 * var(--u)) rgba(255, 255, 255, 0.3);
  pointer-events: none;
}
.fleche {
  position: absolute;
  top: calc(105 * var(--u));
  z-index: 3;
  width: calc(53 * var(--u));
  height: calc(52 * var(--u));
  font-size: calc(32 * var(--u));
  line-height: 1;
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.7);
  cursor: pointer;
}
.fleche--gauche { left: calc(44 * var(--u)); }
.fleche--droite { right: calc(2 * var(--u)); }
.fleche:hover { background: rgba(255, 255, 255, 0.25); }

/* Séries : galerie, 6 par ligne puis retour à la ligne */
.series {
  display: grid;
  grid-template-columns: repeat(6, calc(123 * var(--u)));
  gap: calc(32 * var(--u)) calc(42 * var(--u));
  padding: 0 0 calc(40 * var(--u)) calc(12 * var(--u));
}
.series__item {
  width: calc(123 * var(--u));
  height: calc(166 * var(--u));
  display: block;
  cursor: pointer;
}
.series__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.btn-menu:focus-visible,
.btn-icone:focus-visible,
.fleche:focus-visible,
.top__item:focus-visible,
.series__item:focus-visible {
  outline: 2px solid var(--violet-clair);
  outline-offset: 3px;
}

@media (max-width: 700px) {
  .btn-menu { width: 64px; height: 72px; }
  .entete { height: 72px; padding-right: 12px; }
  .series {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    padding: 0 16px 24px;
  }
  .series__item {
    width: 100%;
    height: auto;
    aspect-ratio: 123 / 166;
  }
}
</style>
