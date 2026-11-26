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

  for (const size of patternData.sizes) {
    if (typeof size?.size !== 'string' || !size.size.trim()) {
      return false
    }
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

        if (!Number.isFinite(grams) || grams <= 0) {
          return false
        }
      }
    }
  }

  return true
}
