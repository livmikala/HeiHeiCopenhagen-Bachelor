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