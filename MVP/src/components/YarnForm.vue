<script setup>
import { ref, computed } from 'vue' 

const yarnName = ref('')
const yarnBrand = ref ('')
const yarnGrams = ref ('')
const yarnMeters = ref ('')
const yarnGramsPerSkein = ref ('')
const totalMeters = computed(() => {
    if(!yarnGrams.value || !yarnGramsPerSkein.value || !yarnMeters.value) {
        return 0
    }

    return (yarnGrams.value / yarnGramsPerSkein.value) * yarnMeters.value
})
</script >
<template>
    <h2>Tilføj garn til dit garnlager</h2>
    <div>
        <label for="yarnName">Garnets navn:</label>
        <input type="text" id="yarnName" v-model="yarnName" />
    </div>
    <div>
        <label for="yarnBrand">Mærke:</label>
        <input type="text" id="yarnBrand" v-model="yarnBrand">
    </div>
    <div>
        <label for="yarnGrams">Gram:</label>
        <input type="number" id="yarnGrams" v-model.number="yarnGrams" min="0" step="1">
    </div>
    <div>
        <label for="yarnMeters">Garnets løbelængde:</label>
        <input type="number" id="yarnMeters" v-model.number="yarnMeters" min="0" step="1">
    </div>
    <div>
        <label for="yarnGramPerSkein">Gram pr. nøgle:</label>
        <input type="number" id="yarnGramsPerSkein" v-model.number="yarnGramsPerSkein" min="0" step="1">
    </div>
<p>Du har i alt {{totalMeters}} meter garn</p>   
</template>
