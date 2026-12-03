<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

defineProps({
  libelle: { type: String, required: true },
  elements: { type: Array, required: true }, // [{ valeur, texte }]
  modelValue: { type: [String, Number], default: null },
})
const emit = defineEmits(['update:modelValue'])

const ouvert = ref(false)
const racine = ref(null)

function choisir(valeur) {
  emit('update:modelValue', valeur)
  ouvert.value = false
}

function clicDehors(e) {
  if (racine.value && !racine.value.contains(e.target)) ouvert.value = false
}

onMounted(() => document.addEventListener('click', clicDehors))
onBeforeUnmount(() => document.removeEventListener('click', clicDehors))
</script>

<template>
  <div ref="racine" class="menu" @keydown.esc="ouvert = false">
    <button
      type="button"
      class="sm-btn menu__bouton"
      aria-haspopup="listbox"
      :aria-expanded="ouvert"
      @click="ouvert = !ouvert"
    >
      {{ libelle }}
      <svg class="menu__fleche" :class="{ 'menu__fleche--haut': ouvert }" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </button>

    <ul v-if="ouvert" class="menu__liste" role="listbox">
      <li v-for="el in elements" :key="el.valeur" role="option" :aria-selected="el.valeur === modelValue">
        <button
          type="button"
          class="menu__choix"
          :class="{ 'menu__choix--actif': el.valeur === modelValue }"
          @click="choisir(el.valeur)"
        >{{ el.texte }}</button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.menu {
  position: relative;
}
.menu__fleche {
  transition: transform 0.2s;
}
.menu__fleche--haut {
  transform: rotate(180deg);
}
.menu__liste {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 20;
  min-width: 100%;
  width: max-content;
  max-width: min(420px, 90vw);
  max-height: 320px;
  padding: 8px;
  margin: 0;
  overflow-y: auto;
  list-style: none;
  background: #12091f;
  border: 1px solid var(--sm-bord);
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
}
.menu__choix {
  display: block;
  width: 100%;
  padding: 10px 14px;
  color: #fff;
  font: inherit;
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: 10px;
}
.menu__choix:hover,
.menu__choix:focus-visible {
  background: rgba(138, 43, 226, 0.3);
  outline: none;
}
.menu__choix--actif {
  font-weight: 700;
  background: rgba(138, 43, 226, 0.45);
}
</style>
