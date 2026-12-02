import express from 'express'
import 'dotenv/config'
import { rateLimit } from 'express-rate-limit'
import { createPatternPrompt, extractPatternData } from './services/aiService.js'
import { validatePatternData } from './utils/patternValidation.js'
import { normalizePatternData } from './utils/patternNormalization.js'

const app = express()
const PORT = 3000
const allowedDomains = [
  'myfavouritethings-knitwear.com',
  'knittingforolive.dk',
  'anneventzel.com'
]

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'For mange forespørgelser. Prøv igen senere'
  }
})

app.use('/api', apiLimiter)

console.log('Brave API-nøgle fundet:', Boolean(process.env.BRAVE_API_KEY))
console.log('OpenAI API-nøgle fundet:', Boolean(process.env.OPENAI_API_KEY))

app.get('/api/test', (req, res) => {
  res.json({ message: 'Hej fra HeiHeiCopenhagen backend' })
})

app.get('/api/search-patterns', async (req, res) => {
  const query = req.query.q
  if (
    typeof query !== 'string' ||
    query.trim().length === 0 ||
    query.length > 2000
  ) {
    return res.status(400).json({
      error: 'Ugyldig søgeparameter'
    })
  }
  console.log('Express modtager søgningen:', query)
  try {
    const url = new URL('https://api.search.brave.com/res/v1/web/search')
    url.searchParams.set('q', query)
    url.searchParams.set('count', '5')

    const response = await fetch(url, {
      headers: {
        'X-Subscription-Token': process.env.BRAVE_API_KEY,
        Accept: 'application/json',
      },
    })
    if (!response.ok) {
      throw new Error(`Brave API-fejl: ${response.status}`)
    }

    const data = await response.json()

    const results = (data.web?.results ?? []).map((result) => ({
      title: result.title,
      url: result.url,
      description: result.description,
    }))

    res.json(results)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Søgningen mislykkedes' })
  }
})

app.get('/api/test-pattern-page', async (req, res) => {
  try {
    const url = req.query.url

    if (typeof url !== 'string') {
      return res.status(400).json({
        error: 'Ugyldig URL'
      })
    }

    let parsedURL

    try {
      parsedURL = new URL(url)
    } catch {
      return res.status(400).json({
        error: 'Ugyldig URL'
      })
    }

    const hostname = parsedURL.hostname.replace(/^www\./, '')

    if (
      parsedURL.protocol !== 'https:' ||
      !allowedDomains.includes(hostname) ||
      parsedURL.username ||
      parsedURL.password ||
      parsedURL.port
    ) {
      return res.status(403).json({
        error: 'URL er ikke tilladt'
      })
    }

    const response = await fetch(parsedURL, {
      redirect: 'error'
    })

    if (!response.ok) {
      throw new Error(`HTTP-fejl: ${response.status}`)
    }

    console.log('Opskriftssidens status:', response.status)

    const html = await response.text()

    console.log('HTML hentet:', html.length, 'tegn')
    console.log('Indeholder strikkefasthed:', html.toLowerCase().includes('strikkefasthed'))

    const position = html.toLowerCase().indexOf('strikkefasthed')

    const tekst = html.slice(position, position + 500)
    console.log('Tekst omkring strikkefasthed:', tekst)

    const aiTekst = html.slice(Math.max(0, position - 2000), position + 2000)
    console.log('Tekst til AI:', aiTekst)

    const metaDescription = html.match(/<meta property="og:description" content="([^"]*)"/i)
    console.log('Meta description:', metaDescription?.[1])

    const metaText = metaDescription?.[1] || ''

    const pageTitle = html.match(/<title>(.*?)<\/title>/is)?.[1] || ''

    const aiInput = metaText.toLowerCase().includes('strikkefasthed')
      ? `${pageTitle}\n${metaText}`
      : `${pageTitle}\n${metaText}\n${aiTekst}`
    console.log('AI input:', aiInput)

    const prompt = createPatternPrompt(aiInput)
    console.log('AI-prompt:', prompt)

    const aiData = await extractPatternData(prompt)
    const message = aiData.output.find((item) => item.type === 'message')
    const aiText = message?.content.find((item) => item.type === 'output_text')?.text

    if (!aiText) {
      throw new Error('AI returnerede ingen opskriftsdata')
    }

    const patternData = JSON.parse(aiText)
    console.log('AI-data inden validering:')
    console.dir(patternData, { depth: null })
    if (!validatePatternData(patternData)) {
      throw new Error('Opskriften indeholder ugyldige eller manglende data')
    }

    console.log('Validering af opskriftsdata: Godkendt')

    const normalizedPattern = normalizePatternData(patternData, url)

    console.log('Normaliseret opskrift:')
    console.dir(normalizedPattern, { depth: null })

    console.log('Tokenforbrug:', aiData.usage)

    const match =
      tekst.match(/10\s*cm\s*=\s*(\d+)\s*masker/i) ||
      tekst.match(/strikkefasthed:\s*(\d+)\s*masker/i)
    console.log('Fundet antal masker:', match?.[1] ?? 'Ikke fundet')

    res.json(normalizedPattern)
  } catch (error) {
    console.log('Fejl ved hentning af opskriftssiden:', error)
    res.status(500).json({ error: 'Kunne ikke hente opskriftssiden' })
  }
})

app.listen(PORT, () => {
  console.log(`Serveren kører på ${PORT}`)
})
