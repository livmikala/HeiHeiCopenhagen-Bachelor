<script setup lang="ts">
import { usePatternMatch } from '@/composables/usePatternMatch';

const { patternMatch } = usePatternMatch()


</script>
<template>
    <h1>Opskrifter til dit garn</h1>
    <p>Forslag baseret på dine garnoplysninger</p>
    <div v-if="patternMatch.length === 0">
        <p>Der er ingen opskriftsforslag at vise.</p>
        <p>Prøv at søge igen eller tilpas dine garnoplysninger</p>

        <RouterLink to="/yarninventory">
            Tilbage til garnlager
        </RouterLink>
    </div>

    <div
    v-for="(match, index) in patternMatch"
    :key="index"
    class="pattern-card"
    >
    <h2>{{ match.pattern.name }}</h2>
    <p>Designer: {{ match.pattern.designer || 'Ikke oplyst' }}</p>
    <p>Strikkefasthed: {{ match.pattern.gauge }} m/10 cm</p>
    <div v-if="match.requiresMultipleYarns">
        <p>Denne opskrift kræver flere garntyper holdt sammen til en tråd.</p>
        <p>Garnmængden er derfor ikke vurderet.</p>
    </div>

    <div v-else-if="match.results">
        <h3>Garnforbrug fordelt på størrelser</h3>
        <div v-for="result in match.results" :key="result.size">
            <p>
                {{ result.size }}: {{ result.requiredMeters }} meter
                - {{ result.hasEnough ? 'Du har nok garn' : 'Du mangler garn' }}
            </p>
        </div>
    </div>

    <a 
    :href="match.pattern.url"
    target="_blank"
    rel="noopener noreferrer">
se opskrift
</a>

    </div>
</template>