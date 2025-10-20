
const axios = require('axios')
const cheerio = require('cheerio')
const express= require('express')
const env = require('dotenv').config()

const port = process.env.PORT

const app = express()
const articles = []
const newspapers = [
    {
        name: 'thetimes',
        address: 'https://www.thetimes.com/uk/environment/climate-change',
        base: 'https://www.thetimes.com/uk',
    },
    {
        name: 'guardian',
        address: 'https://www.theguardian.com/environment/climate-crisis',
        base: 'https://www.theguardian.com',
    },
    {
        name: 'telegraph',
        address: 'https://www.telegraph.co.uk/climate-change',
        base: 'https://www.telegraph.co.uk'
    }
]


newspapers.forEach(newspaper=>{
    axios.get(newspaper.address)
    .then(resp=>{
        const html = resp.data
        const $ = cheerio.load(html)

        $('a:contains("climate")', html).each(function(){
            const title = $(this).text()
            const url = $(this).attr('href')
            articles.push({
                title: newspaper.base+url, 
                source: newspaper.name
            })
        })
    })
})


app.get('/', (req, res)=>{
    res.json('welcome to my climate change API')
})
app.get('/news', async(req, res)=>{
    res.json(articles)
})
app.get('/news/:newspaperId', (req, res)=>{
    const newspaperId = req.params.newspaperId
    const np = newspapers.filter(newspaper => newspaper.name === newspaperId)[0].address
    const bs = newspapers.filter(newspaper => newspaper.name === newspaperId)[0].base
    axios.get(np)
    .then(resp=>{
        const html = resp.data
        const $ = cheerio.load(html)
        const specificArticle = []
        $('a:contains("climate")', html).each(function (){
            const title = $(this).text()
            const url = $(this).attr('href')
            specificArticle.push({
                title,
                url: bs + url,
                source: newspaperId
            })
        })
        res.json(specificArticle)
    }).catch(err=>console.log(err))
})
app.listen(port, ()=>{console.log(`server runnig on port ${port}`)})