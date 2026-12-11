//AI-assisteret udvikling (OpenAI 2026, Bilag 15.7.2)

function validateGrams(grams) {
  if (typeof grams === 'number') {
    return Number.isFinite(grams) && grams > 0
  }

  if (typeof grams === 'string') {
    const match = grams.trim().match(/^(\d+)\s*[-–]\s*(\d+)$/)

    if (!match) {
      return false
    }

    const minGrams = Number(match[1])
    const maxGrams = Number(match[2])

    return Number.isFinite(minGrams) &&
    Number.isFinite(maxGrams) &&
    minGrams > 0 &&
    maxGrams >= minGrams
  }

  return false
}

//AI-assisteret udvikling (OpenAI 2026, Bilag 15.7.1)

export function validatePatternData(patternData) {
  if (!patternData || typeof patternData !== 'object' || Array.isArray(patternData)) {
    return false
  }

  if (typeof patternData.name !== 'string' || !patternData.name.trim()) {
    return false
  }

  if (!Number.isFinite(patternData.gauge) || patternData.gauge <= 0) {
    return false
  }

  if (!Array.isArray(patternData.sizes) || patternData.sizes.length === 0) {
    return false
  }

  if (!Array.isArray(patternData.yarnOptions) || patternData.yarnOptions.length === 0) {
    return false
  }

  const uniqueSizes = new Set()

  for (const size of patternData.sizes) {
    if (typeof size?.size !== 'string' || !size.size.trim()) {
      return false
    }
  

  const sizeLabel = size.size.trim()

  if (uniqueSizes.has(sizeLabel)) {
    return false
  }

  uniqueSizes.add(sizeLabel)

}


  for (const option of patternData.yarnOptions) {
    if (!Array.isArray(option?.requiredYarns) || option.requiredYarns.length === 0) {
      return false
    }

    for (const yarn of option.requiredYarns) {
      if (!yarn || !Number.isFinite(yarn.gramsPerSkein) || yarn.gramsPerSkein <= 0) {
        return false
      }

      if (!Number.isFinite(yarn.meters) || yarn.meters <= 0) {
        return false
      }
      if (
        !yarn.gramsBySize ||
        typeof yarn.gramsBySize !== 'object' ||
        Array.isArray(yarn.gramsBySize)
      ) {
        return false
      }
      for (const size of patternData.sizes) {
        const grams = yarn.gramsBySize[size.size]

        if (!validateGrams(grams)) {
          return false
        }
      }
    }
  }

  return true
}
