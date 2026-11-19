export function matchGauge (
    yarnMinGauge: number,
    yarnMaxGauge: number,
    patternGauge: number
) : boolean {
    return patternGauge >= yarnMinGauge && patternGauge <= yarnMaxGauge
}

export function parseGauge(gauge: string) {
    const parts = gauge.split('-').map(Number)

    const minGauge = parts[0]
    const maxGauge = parts[1] ?? parts[0]

    return { minGauge, maxGauge }
}

export function getGramsBySize(
    gramsBySize: Record<string, number>
) {
    return Object.entries(gramsBySize)
}

export function checkYarnAmount(
    gramsBySize: Record<string, number>,
    availableGrams: number,
) {
    return Object.entries(gramsBySize).map(([size, requiredGrams]) => {
        return {
            size: size,
            requiredGrams: requiredGrams,
            availableGrams: availableGrams,
            hasEnough: availableGrams >= requiredGrams
        }
    })
}

export function calculateRequiredMeters(
    requiredGrams: number,
    gramsPerSkein: number,
    metersPerSkein: number
) :  number {
    return (requiredGrams/gramsPerSkein) * metersPerSkein
}

export function getMetersBySize(
    gramsBySize: Record<string, number>,
    gramsPerSkein: number,
    metersPerSkein: number
) {
    return getGramsBySize(gramsBySize).map(([Sanitizer, grams]) => {
        return {
            size: Sanitizer,
            requiredMeters: calculateRequiredMeters(
                grams,
                gramsPerSkein,
                metersPerSkein
            )
        }
    })
}

export function checkYarnMeters(
    metersBySize: { size: string; requiredMeters: number }[],
    availableMeters: number
) {
return metersBySize.map((item) => {
            return {
                size: item.size,
                requiredMeters: item.requiredMeters,
                hasEnough: availableMeters >= item.requiredMeters
            }
        })
}