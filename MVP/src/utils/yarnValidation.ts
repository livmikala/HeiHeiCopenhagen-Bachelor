//AI-assisteret udvikling af inputvalidering, herunder AI-genereret RegEx (OpenAI 2026)

export function validateGauge(gauge: string): boolean {
    const pattern = /^[0-9]{1,2}(-[0-9]{1,2})?$/

    if (!pattern.test(gauge)) {
        return false
    }

    const parts = gauge.split('-').map(Number)
    const minGauge = parts[0]!
    const maxGauge = parts[1] ?? minGauge

    return minGauge > 0 && maxGauge >= minGauge
}