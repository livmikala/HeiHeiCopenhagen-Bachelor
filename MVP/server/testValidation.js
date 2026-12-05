import { validatePatternData } from './utils/patternValidation.js'
import { normalizePatternData } from './utils/patternNormalization.js'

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
const testGrams = [
    500,
    "500-550",
    "500–550",
    "500 - 550",
    "550-500",
    "0-500",
    "500",
    null
]

console.log('Test af garnmængder og intervaller:')

for (const grams of testGrams) {
    const intervalPattern = structuredClone(testPattern)

    intervalPattern.yarnOptions[0].requiredYarns[0].gramsBySize.M = grams

    console.log(JSON.stringify(grams), validatePatternData(intervalPattern))
}

const duplicatSizes = structuredClone(testPattern)

duplicatSizes.sizes.push({ size: 'S'})

console.log(
    'Identiske størrelsesbetegnelser:',
    validatePatternData(duplicatSizes)
)

const ageSizes = structuredClone(testPattern)

ageSizes.sizes = [
    { size: '3 måneder' },
    { size: '3 år' }
]

ageSizes.yarnOptions[0].requiredYarns[0].gramsBySize = {
    '3 måneder': 50,
    '3 år': 100
}

console.log(
    'Størrelser med forskellige aldersenheder:',
    validatePatternData(ageSizes)
)