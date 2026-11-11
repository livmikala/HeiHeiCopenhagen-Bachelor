<script setup>
import { ref } from 'vue' 

const yarnName = ref('')
</script >
<template>
    <h2>Tilføj garn til dit garnlager</h2>
    <div>
        <label for="yarnName">Garnets navn:</label>
        <input type="text" id="yarnName" v-model="yarnName" />
        
    </div>
    <p>Du har skrevet: {{ yarnName }}</p>
</template>