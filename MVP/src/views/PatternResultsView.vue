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
v-for="match in patternMatch"
:key="match.pattern.id"
class="pattern-card">
<h2>{{ match.pattern.name }}</h2>
<p>Designer: {{ match.pattern.designer || 'Ikke oplyst' }}</p>
<p>Strikkefasthed: {{ match.pattern.gauge }} m/10 cm</p>
<p>
    Vurderingen er baseret på garnets løbelængde.
    Det faktiske garnforbrug kan variere.
</p>
<div
v-for="option in match.options"
:key="option.optionId"
class="yarn-option"
>
<h3>{{ option.yarnNames.join(' + ') }}</h3>
<div v-if="option.requiresMultipleYarns">
    <p>Denne garnkombination kræver flere garner.</p>
    <p>Garnmængden er derfor ikke vurderet.</p>
</div>
<div v-else-if="option.results">
    <h4>Garnforbrug fordelt på størrelser</h4>
    <div v-for="result in option.results" :key="result.size">
        <p>
            {{ result.size }}
            <span v-if="result.minRequiredMeters !== undefined">
                {{ result.minRequiredMeters }} - {{ result.requiredMeters }} meter
            </span>
            <span v-else>
                {{ result.requiredMeters }} meter
            </span>
            -
            <span v-if="result.hasEnough">
                Du har nok garn
            </span>
            <span v-else-if="result.possiblyEnough">
                Du har muligvis nok garn
            </span>
            <span v-else>
                Du mangler garn
            </span>
        </p>
    </div>
</div>
</div>
<a 
:href="match.pattern.url"
target="_blank"
rel="noopener noreferrer"
>
Se opskrift
</a>
</div>
</template>