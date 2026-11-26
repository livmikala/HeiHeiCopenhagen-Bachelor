import { validatePatternData } from './utils/patternValidation.js'
import { normalizePatternData } from './utils/patternNormalization.js'
import { normalizeClass } from 'vue'

const testPattern = {
    name: 'Testopskrift',
    gauge: 20,
    sizes: [
        { size: 'S' },
        { size: 'M' }
    ],
    yarnOptions: [
        {
            requiredYarns: [
                {
                    gramsPerSkein: 50,
                    meters: 91,
                    gramsBySize: {
                        S: 700,
                        M: 750
                    }
                }
            ]
        }
    ]
}

console.log('Gyldig opskrift:', validatePatternData(testPattern))

const invalidGauge = {
    ...testPattern,
    gauge: 0
}

console.log('Ugyldig strikkefasthed:', validatePatternData(invalidGauge))

const invalidYarn = structuredClone(testPattern)

invalidYarn.yarnOptions[0].requiredYarns[0].gramsPerSkein = 0

console.log('Ugyldig garnvægt:', validatePatternData(invalidYarn))


const missingGrams = structuredClone(testPattern)

delete missingGrams.yarnOptions[0].requiredYarns[0].gramsBySize.M

console.log('Manglende garnmængde:', validatePatternData(missingGrams))

const normalizedPattern = normalizePatternData(
    testPattern,
    'https://example.com/testopskrift'
)

console.log('Normaliseret opskrift:')
console.dir(normalizedPattern, { depth: null })