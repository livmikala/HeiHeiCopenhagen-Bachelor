<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <main>
    <h1>HeiheiCopenhagen</h1>

    <nav>
      <RouterLink to="/">Forside</RouterLink>
      <RouterLink to="/yarnInventory">Mit garnlager</RouterLink>
    </nav>
    <RouterView />
  </main>
</template>
