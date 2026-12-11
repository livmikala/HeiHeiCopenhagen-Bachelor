import type { Pattern }  from '@/types/Pattern'

//AI-assisteret udvikling (OpenAI 2026, Bilag 15.5.3)

export function matchGauge (
    yarnMinGauge: number,
    yarnMaxGauge: number,
    patternGauge: number
) : boolean {
    return patternGauge >= yarnMinGauge && patternGauge <= yarnMaxGauge
}

//AI-assisteret udvikling (OpenAI 2026, Bilag 15.5.3)

export function findMatchingPatterns(
    minGauge: number,
    maxGauge: number,
    patterns: Pattern[]
): Pattern[] {
    return patterns.filter(pattern =>
    matchGauge(minGauge, maxGauge, pattern.gauge)
)
}

//AI-genereret funktion med efterfølgende tilpasning (OpenAI 2026, Bilag 15.5.1)

export function parseGauge(gauge: string) {
    gauge = String(gauge)
    const parts = gauge.split('-').map(Number)

    const minGauge = parts[0]
    const maxGauge = parts[1] ?? parts[0]

    return { minGauge, maxGauge }
}

//AI-assisteret udvikling (OpenAI 2026, Bilag 15.5.4)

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

//AI-assisteret udvikling (OpenAI 2026, Bilag 15.5.7 og 15.10.2)

export function checkYarnMeters(
    metersBySize: { 
        size: string; 
        requiredMeters: number;
        minRequiredMeters?: number
    }[],
    availableMeters: number
) {
return metersBySize.map((item) => {
            return {
                size: item.size,
                requiredMeters: item.requiredMeters,
                minRequiredMeters: item.minRequiredMeters,
                hasEnough: availableMeters >= item.requiredMeters,
                possiblyEnough:
                    item.minRequiredMeters !== undefined &&
                    availableMeters >= item.minRequiredMeters &&
                    availableMeters < item.requiredMeters
            }
        })
}