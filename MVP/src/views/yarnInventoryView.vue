<script setup lang="ts">
import { ref } from 'vue'

type Yarn = {
    name: string,
    brand: string,
    grams: number,
    meters: number,
    gramPerSkein: number,
    color: string,
    gauge: string,
    needleSize: string,
    totalMeters: number
}

const savedYarn = ref<Yarn[]>(JSON.parse(localStorage.getItem('savedYarn') || '[]'))

function deleteYarn(index: number) {
    if (!window.confirm('Er du sikker på, at du vil slette dette garn?')) return
    
    savedYarn.value.splice(index, 1)
    localStorage.setItem('savedYarn', JSON.stringify(savedYarn.value))
}
</script>
<template>
    <h1>Mit garnlager</h1>
    <div v-for="(yarn, index) in savedYarn" :key="index">
        <h2>{{ yarn.brand }} {{ yarn.name }} - {{ yarn.color }}</h2>
        <p>{{ yarn.grams }} gram - {{ yarn.totalMeters }} meter</p>
        <p>Strikkefasthed: {{ yarn.gauge }} m/10 cm</p>
    <div>
        <button type="button">Find opskrifter</button>
        <button type="button">Rediger</button>
        <button type="button" @click="deleteYarn(index)">Slet</button>
    </div>    
    </div>
</template>