const axios = require('axios');
const https = require('https');
const cheerio = require('cheerio'); // npm install cheerio

const httpsAgent = new https.Agent({  
    rejectUnauthorized: false
});

async function getProfiles(url) {
    try {
        const response = await axios.get(url, { httpsAgent });
        const $ = cheerio.load(response.data);
        
        // Extrair informações disponíveis na página pública
        const profile = {
            nome: $('h1.top-card-layout__title').text().trim(),
            headline: $('div.top-card-layout__headline').text().trim(),
            localizacao: $('div.top-card__subline-item').first().text().trim(),
            
            // Educação
            educacao: [],
            // Experiência
            experiencia: [],
            
            // Observação: dados detalhados requerem autenticação/API oficial
            observacoes: 'Dados limitados - página pública'
        };

        // Tentar extrair educação (se visível)
        $('.education__list-item').each((i, el) => {
            profile.educacao.push({
                instituicao: $(el).find('.profile-section-card__title').text().trim(),
                curso: $(el).find('.profile-section-card__subtitle').text().trim()
            });
        });

        // Tentar extrair experiência
        $('.experience-item').each((i, el) => {
            profile.experiencia.push({
                cargo: $(el).find('.profile-section-card__title').text().trim(),
                empresa: $(el).find('.profile-section-card__subtitle').text().trim(),
                periodo: $(el).find('.date-range').text().trim()
            });
        });

        return profile;
    } catch (error) {
        console.error('Error fetching profile:', error.message);
        throw error;
    }   
}

// Testar
getProfiles('https://www.linkedin.com/in/erickwendel/')
    .then(profile => {
        console.log(JSON.stringify(profile, null, 2));
    })
    .catch(error => {
        console.error('Failed:', error.message);
    });