<script setup lang="ts">
import { ref } from 'vue'

const savedYarn = ref(JSON.parse(localStorage.getItem('savedYarn') || '[]'))
</script>
<template>
    <H1>Mit garnlager</H1>
    <div v-for="(yarn, index) in savedYarn" :key="index">
        <p>{{ yarn.name }}</p>
    </div>
</template>