import express from 'express'
import 'dotenv/config'

const app = express()
const PORT = 3000

console.log('Brave API-nøgle fundet:', Boolean(process.env.BRAVE_API_KEY))

app.get('/api/test', (req, res) => {
    res.json({ message: 'Hej fra HeiHeiCopenhagen backend'})
})

app.get('/api/search-patterns', async (req, res) => {
    const query =req.query.q
    try {
    const url = new URL('https://api.search.brave.com/res/v1/web/search')
    url.searchParams.set('q', query)
    url.searchParams.set('count', '5')

    const response = await fetch(url, {
        headers: {
            'X-Subscription-Token': process.env.BRAVE_API_KEY,
            'Accept': 'application/json'
        }
    })
    if (!response.ok) {
        throw new Error (`Brave API-fejl: ${response.status}`)
    }

    const data = await response.json()


    const results = (data.web?.results ?? []).map(result => ({
        title: result.title,
        url: result.url,
        description: result.description
    }))

    res.json(results)
    
} catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Søgningen mislykkedes' })
}
})

app.listen(PORT, () => {
    console.log(`Serveren kører på ${PORT}`)
})