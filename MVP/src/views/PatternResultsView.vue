<script setup lang="ts">
import { usePatternMatch } from '@/composables/usePatternMatch';
import { usePatternSearch } from '@/composables/usePatternSearch';
import LoadingSpinner from '@/components/LoadingSpinner.vue';

const { patternMatch, searchedYarn, remainingSearchResults } = usePatternMatch()

const { findMorePatterns, isLoading, searchError } = usePatternSearch()

function getSourceDomain(url:string): string {
    return new URL(url).hostname.replace(/^www\./, '')
}

</script>
<template>
    <h1>Opskrifter til dit garn</h1>
    <p>
        Opskriftsforslagene er baseret på din angivne strikkefasthed.
        Vurderingen af garnmængden er baseret på garnets løbelængde.
        Garnets materiale og øvrige egenskaber indgår ikke i vurderingen.
        Lav altid en strikkeprøve, inden du påbegynder et projekt.
    </p>
    <div v-if="searchedYarn" class="searched-yarn">
        <h2>Du har søgt med</h2>
        <p>
            {{ searchedYarn.brand }}
            {{ searchedYarn.name }}
            {{ searchedYarn.color }}
        </p>
        <p>Garnmængde: {{ searchedYarn.grams }} gram</p>
        <p>Samlet løbelængde: {{ searchedYarn.totalMeters }} meter</p>
        <p>Strikkefasthed: {{ searchedYarn.gauge }} m/10 cm</p>

    </div>
    <div v-if="patternMatch.length === 0 && !isLoading">
        <p>Der er ingen opskriftsforslag at vise.</p>

        <p v-if="remainingSearchResults.length > 0">
            Du kan vælge at få undersøgt flere opskrifter.
        </p>
        <p v-else>
            Prøv at søge igen eller tilpas dine garnoplysninger
        </p>

        <RouterLink to="/yarninventory">
            Tilbage til garnlager
        </RouterLink>
    </div>
    <!--AI-assisteret udvikling af samlet resultatvisning og garnalternativer (OpenAI 2026, Bilag 15.10.1 og 15.11.1)-->
<div 
v-for="match in patternMatch"
:key="match.pattern.id"
class="pattern-card">
<h2>{{ match.pattern.name }}</h2>
<p v-if="match.pattern.designer">
    Designer: {{ match.pattern.designer || 'Ikke oplyst' }}
</p>
<p v-else>Kilde: {{ getSourceDomain(match.pattern.url) }}</p>
<p>Strikkefasthed: {{ match.pattern.gauge }} m/10 cm</p>
<p>
    Vurderingen er baseret på garnets løbelængde.
    Det faktiske garnforbrug kan variere.
</p>
<details
v-for="option in match.options"
:key="option.optionId"
class="yarn-option"
>
<summary>{{ option.yarnNames.join(' + ') }}</summary>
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
</details>
<a 
:href="match.pattern.url"
target="_blank"
rel="noopener noreferrer"
>
Se opskrift
</a>
</div>

<div v-if="isLoading">
    <LoadingSpinner />
    <p>Undersøger flere opskrifter...</p>
</div>

<p v-if="searchError" role="alert">
    {{ searchError }}
</p>

<button
v-if="remainingSearchResults.length > 0"
:disabled="isLoading"
@click="findMorePatterns"
>
Find flere opskrifter
</button>
</template>
<style scoped>
.yarn-option {
    margin: 12px 0;
}

.yarn-option summary {
    cursor: pointer;
    font-weight: bold;
}
.searched-yarn {
    border: 1px solid #ccc;
    border-radius: 5px;
    padding: 16px;
    margin-bottom: 24px;
}
</style>