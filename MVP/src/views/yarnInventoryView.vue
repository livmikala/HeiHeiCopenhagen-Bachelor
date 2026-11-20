<script setup lang="ts">
import { ref } from 'vue'
import { calculateTotalMeters, getMetersBySize } from '@/utils/yarnCalculations'
import { matchGauge, parseGauge, checkYarnMeters, findMatchingPatterns } from '@/utils/matchPatterns'
import patterns from '@/data/patternInfo.json'

type Yarn = {
    name: string,
    brand: string,
    grams: number,
    meters: number,
    gramsPerSkein: number,
    color: string,
    gauge: string,
    needleSize: string,
    totalMeters: number
}

const savedYarn = ref<Yarn[]>(JSON.parse(localStorage.getItem('savedYarn') || '[]'))

function findPatterns(yarn: Yarn) {
    const { minGauge, maxGauge } = parseGauge(yarn.gauge)

    const matchingPatterns = findMatchingPatterns(minGauge, maxGauge, patterns)

    console.log('Mulige opskrifter:', matchingPatterns)
    console.log('Brugerens samlede løbelængde:', yarn.totalMeters)
    console.log('Brugerens valgte garn:', yarn.brand, yarn.name)

    matchingPatterns.forEach((pattern) => {
        pattern.yarnOptions.forEach((option) => {
            const requiresMultipleYarns = option.requiredYarns.length > 1
            option.requiredYarns.forEach((requiredYarn) => {
        const metersBySize = getMetersBySize(
            requiredYarn.gramsBySize as Record<string, number>,
            requiredYarn.gramsPerSkein,
            requiredYarn.meters
        )
        
        const results = requiresMultipleYarns
            ? null
            : checkYarnMeters(metersBySize, yarn.totalMeters)
        console.log(
            option.description, 
            requiredYarn.name, 
            results,
            option.requiredYarns.length > 1
            ? 'Kræver flere garntyper'
            : 'Kræver én garntype'
        )
        })
    })
            
    })
}

const editingIndex = ref<number | null>(null)
const editingYarn = ref<Yarn | null>(null)

function deleteYarn(index: number) {
    if (!window.confirm('Er du sikker på, at du vil slette dette garn?')) return
    
    savedYarn.value.splice(index, 1)
    localStorage.setItem('savedYarn', JSON.stringify(savedYarn.value))
}

function editYarn(index: number) {
    editingIndex.value = index
    editingYarn.value = { ...savedYarn.value[index]! }
}
function saveEditedYarn() {
    if (editingIndex.value === null || editingYarn.value === null) return
    editingYarn.value.totalMeters = calculateTotalMeters(
        editingYarn.value.grams,
        editingYarn.value.gramsPerSkein,
        editingYarn.value.meters
    )

    savedYarn.value[editingIndex.value] = { ...editingYarn.value }

    localStorage.setItem('savedYarn', JSON.stringify(savedYarn.value))

    editingIndex.value = null
    editingYarn.value = null
}

function cancelEdit() {
    editingIndex.value = null
    editingYarn.value = null
}
</script>
<template>
    <h1>Mit garnlager</h1>
    <div v-for="(yarn, index) in savedYarn" :key="index">
        <h2>{{ yarn.brand }} 

            <input type="text" v-if="editingIndex === index && editingYarn" v-model="editingYarn.name">
           <span v-else>{{ yarn.name }}</span> 
           - {{ yarn.color }}</h2>
        <p><input type="number" v-if="editingIndex === index && editingYarn"
            v-model.number="editingYarn.grams">
            <span v-else>{{ yarn.grams }}</span> gram - {{ yarn.totalMeters }} meter</p>
        <p>Strikkefasthed: {{ yarn.gauge }} m/10 cm</p>
    <div>
        <button type="button" @click="findPatterns(yarn)">Find opskrifter</button>
        <button type="button" @click="editYarn(index)">Rediger</button>
        <button type="button" @click="saveEditedYarn" v-if="editingIndex === index">Gem ændringer</button>
        <button type="button" @click="cancelEdit" v-if="editingIndex === index">Annuller</button>
        <button type="button" @click="deleteYarn(index)">Slet</button>
    </div>    
    </div>
</template>