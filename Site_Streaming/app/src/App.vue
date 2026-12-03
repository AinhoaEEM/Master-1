<script setup>
import './styles/streamme.css'
import BandeauInvitations from './components/BandeauInvitations.vue'
</script>

<template>
  <v-app>
    <v-main class="pa-0">
      <router-view />
    </v-main>
    <BandeauInvitations />
  </v-app>
</template>
