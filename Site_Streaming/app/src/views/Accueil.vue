<script setup>
import { ref } from 'vue'

// Images à placer dans app/public/img/ (adapte les noms à tes fichiers)
const topSeries = ref([
  { id: 1, rang: 1, titre: 'Mercredi', image: '/img/mercredi.jpg' },
  { id: 2, rang: 2, titre: 'Adolescence', image: '/img/adolescence.jpg' },
  { id: 3, rang: 3, titre: 'Pasión de Gavilanes', image: '/img/pasiondegavilanes.jpg' },
])

const series = ref([
  { id: 1, titre: 'Mercredi', image: '/img/mercredi.jpg' },
  { id: 2, titre: 'Manes', image: '/img/manes.jpg' },
  { id: 3, titre: 'Lupin', image: '/img/lupin.jpg' },
  { id: 4, titre: 'La Huésped', image: '/img/lahuesped.jpg' },
  { id: 5, titre: 'Aile', image: '/img/aile.jpg' },
  { id: 6, titre: 'Braquo', image: '/img/braquo.jpg' },
])

const carousel = ref(null)

function defiler(sens) {
  const el = carousel.value
  if (!el) return
  el.scrollBy({ left: sens * el.clientWidth * 0.8, behavior: 'smooth' })
}

function ouvrirMenu() {
  // TODO : ouvrir le menu latéral
}

function rechercher() {
  // TODO : ouvrir la recherche
}

function ouvrirProfil() {
  // TODO : aller vers le profil / favoris
}
</script>

<template>
  <div class="accueil">
    <!-- En-tête -->
    <header class="entete">
      <div class="entete__gauche">
        <button class="btn-menu" aria-label="Ouvrir le menu" @click="ouvrirMenu">
          <span></span><span></span><span></span>
        </button>
        <button class="btn-icone" aria-label="Rechercher" @click="rechercher">
          <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <line x1="15.5" y1="15.5" x2="21" y2="21" />
          </svg>
        </button>
      </div>

      <h1 class="logo">StreamMe</h1>

      <button class="btn-icone btn-profil" aria-label="Mon profil" @click="ouvrirProfil">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
          <circle cx="12" cy="7.5" r="4.5" />
          <path d="M3 21c0-5 4-8 9-8s9 3 9 8z" />
        </svg>
      </button>
    </header>

    <main>
      <!-- Top séries -->
      <section class="bloc">
        <h2 class="bloc__titre">Top séries</h2>
        <div class="top">
          <button class="fleche fleche--gauche" aria-label="Précédent" @click="defiler(-1)">&#8592;</button>
          <div ref="carousel" class="top__piste">
            <article v-for="s in topSeries" :key="s.id" class="top__item">
              <span class="top__rang" aria-hidden="true">{{ s.rang }}</span>
              <img :src="s.image" :alt="`${s.rang}. ${s.titre}`" />
            </article>
          </div>
          <button class="fleche fleche--droite" aria-label="Suivant" @click="defiler(1)">&#8594;</button>
        </div>
      </section>

      <!-- Séries -->
      <section class="bloc bloc--series">
        <h2 class="bloc__titre">Series</h2>
        <div class="series">
          <a
            v-for="s in series"
            :key="s.id"
            :href="`#serie-${s.id}`"
            class="series__item"
          >
            <img :src="s.image" :alt="s.titre" />
          </a>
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
.btn-profil {
  justify-self: end;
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

/* Séries */
.series {
  display: flex;
  gap: calc(42 * var(--u));
  padding: 0 0 0 calc(12 * var(--u));
  overflow-x: auto;
  scrollbar-width: none;
}
.series::-webkit-scrollbar {
  display: none;
}
.series__item {
  flex: 0 0 auto;
  width: calc(123 * var(--u));
  height: calc(166 * var(--u));
  display: block;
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
.series__item:focus-visible {
  outline: 2px solid var(--violet-clair);
  outline-offset: 3px;
}

@media (max-width: 700px) {
  .btn-menu { width: 64px; height: 72px; }
  .entete { height: 72px; padding-right: 12px; }
}
</style>

