const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const app = express();
const PORT = process.env.PORT || 10000;

// Ключи берутся из файла .env, сюда их не вписывайте
const YANDEX_API_KEY = process.env.YANDEX_API_KEY || 'YOUR_YANDEX_API_KEY';
const YANDEX_FOLDER_ID = process.env.YANDEX_FOLDER_ID || 'YOUR_YANDEX_FOLDER_ID';
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || 'YOUR_GOOGLE_CLOUD_API_KEY';

app.use(express.json());
// Отдаем только страницу: раздача всей папки открыла бы исходники сервера
app.get(['/', '/index.html'], (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Простой словарь для базовых переводов
const commonWords = {
    'hola': 'привет',
    'adiós': 'пока',
    'gracias': 'спасибо',
    'por favor': 'пожалуйста',
    'sí': 'да',
    'no': 'нет',
    'buenos días': 'доброе утро',
    'buenas tardes': 'добрый день',
    'buenas noches': 'добрый вечер',
    'cómo estás': 'как дела',
    'bien': 'хорошо',
    'mal': 'плохо',
    'agua': 'вода',
    'comida': 'еда',
    'casa': 'дом',
    'amigo': 'друг',
    'amor': 'любовь',
    'vida': 'жизнь',
    'tiempo': 'время',
    'día': 'день',
    'noche': 'ночь',
    'año': 'год',
    'mes': 'месяц',
    'semana': 'неделя',
    'hora': 'час',
    'minuto': 'минута',
    'segundo': 'секунда',
    'grande': 'большой',
    'pequeño': 'маленький',
    'bueno': 'хороший',
    'malo': 'плохой',
    'nuevo': 'новый',
    'viejo': 'старый',
    'joven': 'молодой',
    'rojo': 'красный',
    'azul': 'синий',
    'verde': 'зеленый',
    'amarillo': 'желтый',
    'blanco': 'белый',
    'negro': 'черный',
    'uno': 'один',
    'dos': 'два',
    'tres': 'три',
    'cuatro': 'четыре',
    'cinco': 'пять',
    'hacer': 'делать',
    'tener': 'иметь',
    'ser': 'быть',
    'estar': 'находиться',
    'ir': 'идти',
    'venir': 'приходить',
    'ver': 'видеть',
    'saber': 'знать',
    'querer': 'хотеть',
    'poder': 'мочь',
    'decir': 'говорить',
    'dar': 'давать',
    'hablar': 'говорить',
    'comer': 'есть',
    'beber': 'пить',
    'vivir': 'жить',
    'trabajar': 'работать',
    'estudiar': 'учиться',
    'yo': 'я',
    'tú': 'ты',
    'él': 'он',
    'ella': 'она',
    'nosotros': 'мы',
    'vosotros': 'вы',
    'ellos': 'они',
    'mi': 'мой',
    'tu': 'твой',
    'su': 'его/ее',
    'nuestro': 'наш',
    'vuestro': 'ваш',
    'este': 'этот',
    'ese': 'тот',
    'aquel': 'тот (дальний)',
    'qué': 'что',
    'quién': 'кто',
    'dónde': 'где',
    'cuándo': 'когда',
    'cómo': 'как',
    'por qué': 'почему',
    'cuánto': 'сколько',
    'muy': 'очень',
    'más': 'больше',
    'menos': 'меньше',
    'también': 'также',
    'pero': 'но',
    'porque': 'потому что',
    'si': 'если',
    'con': 'с',
    'sin': 'без',
    'para': 'для',
    'por': 'по/за',
    'de': 'из/от',
    'en': 'в',
    'a': 'к/в',
    'hasta': 'до',
    'desde': 'с/от'
};

// Функция перевода через Яндекс.Переводчик API v2
async function translateWithYandex(text, from, to) {
    try {
        const https = require('https');
        const postData = JSON.stringify({
            folderId: YANDEX_FOLDER_ID,
            texts: [text],
            targetLanguageCode: to,
            sourceLanguageCode: from
        });

        const options = {
            hostname: 'translate.api.cloud.yandex.net',
            port: 443,
            path: '/translate/v2/translate',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Api-Key ${YANDEX_API_KEY}`,
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        return new Promise((resolve, reject) => {
            const req = https.request(options, (res) => {
                let data = '';
                res.on('data', (chunk) => { data += chunk; });
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data);
                        if (json.translations && json.translations[0]) {
                            resolve(json.translations[0].text);
                        } else if (json.message) {
                            reject(new Error(`Yandex API error: ${json.message}`));
                        } else {
                            reject(new Error('Yandex API: unexpected response'));
                        }
                    } catch (e) {
                        reject(e);
                    }
                });
            });

            req.on('error', reject);
            req.write(postData);
            req.end();
        });
    } catch (error) {
        console.error('Yandex translate error:', error.message);
        throw error;
    }
}

// Функция перевода через официальный Google Cloud Translation API
async function translateWithGoogleCloud(text, from, to) {
    try {
        const url = `https://translation.googleapis.com/language/translate/v2?key=${GOOGLE_API_KEY}`;
        const https = require('https');
        const postData = JSON.stringify({
            q: text,
            source: from,
            target: to,
            format: 'text'
        });

        return new Promise((resolve, reject) => {
            const options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(postData)
                }
            };

            const req = https.request(url, options, (res) => {
                let data = '';
                res.on('data', (chunk) => { data += chunk; });
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data);
                        if (json.data && json.data.translations && json.data.translations[0]) {
                            resolve(json.data.translations[0].translatedText);
                        } else if (json.error) {
                            reject(new Error(`Google API error: ${json.error.message}`));
                        } else {
                            reject(new Error('Google Cloud API: unexpected response'));
                        }
                    } catch (e) {
                        reject(e);
                    }
                });
            });

            req.on('error', reject);
            req.write(postData);
            req.end();
        });
    } catch (error) {
        console.error('Google Cloud translate error:', error.message);
        throw error;
    }
}

// Функция перевода через MyMemory Translation API (бесплатный, без ключа)
async function translateWithMyMemory(text, from, to) {
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
        const https = require('https');
        
        return new Promise((resolve, reject) => {
            https.get(url, (res) => {
                let data = '';
                res.on('data', (chunk) => { data += chunk; });
                res.on('end', () => {
                    try {
                        const json = JSON.parse(data);
                        if (json.responseStatus === 200 && json.responseData) {
                            resolve(json.responseData.translatedText);
                        } else {
                            reject(new Error('MyMemory API error'));
                        }
                    } catch (e) {
                        reject(e);
                    }
                });
            }).on('error', reject);
        });
    } catch (error) {
        console.error('MyMemory translate error:', error.message);
        throw error;
    }
}

// Функция перевода с использованием translate-google
async function translateWithGoogle(text, from, to) {
    try {
        const translate = require('@vitalets/google-translate-api');
        const result = await translate(text, { from, to });
        return result.text;
    } catch (error) {
        console.error('Google translate error:', error.message);
        throw error;
    }
}

// Простой fallback перевод
function fallbackTranslate(text) {
    const lowerText = text.toLowerCase().trim();
    
    // Проверяем прямое совпадение
    if (commonWords[lowerText]) {
        return commonWords[lowerText];
    }
    
    // Пытаемся найти совпадения в тексте
    let translated = text;
    for (const [spanish, russian] of Object.entries(commonWords)) {
        const regex = new RegExp(`\\b${spanish}\\b`, 'gi');
        translated = translated.replace(regex, russian);
    }
    
    return translated;
}

app.post('/api/translate', async (req, res) => {
    try {
        const { text, fromLang = 'es', toLang = 'ru', isWord = false } = req.body;
        
        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        let translation;
        
        // Пытаемся использовать Яндекс.Переводчик API (приоритет для российских пользователей)
        if (YANDEX_API_KEY && YANDEX_API_KEY !== 'YOUR_YANDEX_API_KEY' && 
            YANDEX_FOLDER_ID && YANDEX_FOLDER_ID !== 'YOUR_YANDEX_FOLDER_ID') {
            try {
                translation = await translateWithYandex(text, fromLang, toLang);
                console.log(`Яндекс перевод: "${text.substring(0, 50)}..." -> "${translation.substring(0, 50)}..."`);
                res.json({ translation });
                return;
            } catch (error) {
                console.log('Яндекс.Переводчик не сработал:', error.message);
            }
        }
        
        // Пытаемся использовать официальный Google Cloud Translation API
        if (GOOGLE_API_KEY && GOOGLE_API_KEY !== 'YOUR_GOOGLE_CLOUD_API_KEY') {
            try {
                translation = await translateWithGoogleCloud(text, fromLang, toLang);
                console.log(`Google Cloud перевод: "${text.substring(0, 50)}..." -> "${translation.substring(0, 50)}..."`);
                res.json({ translation });
                return;
            } catch (error) {
                console.log('Google Cloud не сработал:', error.message);
            }
        }
        
        // Пытаемся использовать MyMemory Translation API (бесплатный)
        try {
            translation = await translateWithMyMemory(text, fromLang, toLang);
            console.log(`MyMemory перевод: "${text.substring(0, 50)}..." -> "${translation.substring(0, 50)}..."`);
        } catch (error) {
            console.log('MyMemory не сработал, пробуем Google Translate...');
            // Если MyMemory не сработал, пытаемся Google Translate
            try {
                translation = await translateWithGoogle(text, fromLang, toLang);
                console.log(`Google перевод: "${text.substring(0, 50)}..." -> "${translation.substring(0, 50)}..."`);
            } catch (error2) {
                console.log('Google тоже не сработал, используем встроенный словарь');
                // Если оба API не сработали, используем fallback
                translation = fallbackTranslate(text);
            }
        }

        res.json({ translation });
    } catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({ error: 'Translation failed', message: error.message });
    }
});

// Генерация случайного текста из Wikipedia
app.get('/api/random-text', async (req, res) => {
    try {
        const fetch = (await import('node-fetch')).default;
        const category = req.query.category || 'random';
        const offset = parseInt(req.query.offset) || 0;
        const requestedTitle = req.query.title;
        
        // Категории Wikipedia на испанском
        const categories = {
            historia: 'Historia',
            cultura: 'Cultura',
            geografia: 'Geografía',
            ciencia: 'Ciencia',
            deporte: 'Deporte'
        };
        
        let apiUrl;
        let title;
        
        // Если передан конкретный title, используем его (для продолжения)
        if (requestedTitle) {
            title = requestedTitle;
        } else if (category === 'random' || !categories[category]) {
            // Случайная статья
            const randomResponse = await fetch('https://es.wikipedia.org/api/rest_v1/page/random/summary');
            if (!randomResponse.ok) throw new Error('Wikipedia API error');
            const randomData = await randomResponse.json();
            title = randomData.title;
        } else {
            // Случайная статья из категории
            const categoryName = categories[category];
            const categoryUrl = `https://es.wikipedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Categoría:${encodeURIComponent(categoryName)}&cmlimit=50&cmnamespace=0&format=json`;
            const categoryResponse = await fetch(categoryUrl);
            if (!categoryResponse.ok) throw new Error('Category API error');
            const categoryData = await categoryResponse.json();
            
            const members = categoryData.query.categorymembers;
            if (!members || members.length === 0) {
                // Если категория пустая, берем случайную статью
                const randomResponse = await fetch('https://es.wikipedia.org/api/rest_v1/page/random/summary');
                if (!randomResponse.ok) throw new Error('Wikipedia API error');
                const randomData = await randomResponse.json();
                title = randomData.title;
            } else {
                const randomMember = members[Math.floor(Math.random() * members.length)];
                title = randomMember.title;
            }
        }
        
        // Получаем полный текст статьи (без exintro - всегда весь текст)
        const textUrl = `https://es.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=extracts&explaintext&format=json`;
        const textResponse = await fetch(textUrl);
        if (!textResponse.ok) throw new Error('Text API error');
        const textData = await textResponse.json();
        
        const pages = textData.query.pages;
        const pageId = Object.keys(pages)[0];
        const fullText = pages[pageId].extract || '';
        
        // Берем кусок текста начиная с offset
        let text = fullText.substring(offset);
        let hasMore = false;
        
        // Ограничиваем до 3500 символов (примерно 3-5 абзацев)
        if (text.length > 3500) {
            hasMore = true;
            text = text.substring(0, 3500);
            // Обрезаем до последнего полного предложения
            const lastPeriod = text.lastIndexOf('.');
            if (lastPeriod > 2000) {
                text = text.substring(0, lastPeriod + 1);
            }
        }
        
        const source = `Wikipedia: ${title}`;
        
        res.json({ text, source, title, hasMore });
    } catch (error) {
        console.error('Random text error:', error);
        res.status(500).json({ error: 'Failed to generate text', message: error.message });
    }
});

// Озвучивание текста через Speechify TTS
app.post('/api/speak', async (req, res) => {
    try {
        const { text, lang = 'es' } = req.body;
        
        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }
        
        const apiKey = process.env.SPEECHIFY_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ error: 'Speechify API key not configured' });
        }
        
        // Выбираем голос в зависимости от языка
        const voiceMap = {
            'es': 'guille', // Испанский голос (выбран пользователем)
            'ru': 'ivan', // Русский голос
            'en': 'harper'
        };
        
        const voiceId = voiceMap[lang] || 'alfonso';
        
        // Speechify API has 2000 character limit
        let textToSpeak = text;
        if (text.length > 1900) { // Slightly less than 2000 for safety
            // Cut at sentence boundary if possible
            const lastPeriod = text.lastIndexOf('.', 1900);
            if (lastPeriod > 1000) {
                textToSpeak = text.substring(0, lastPeriod + 1);
            } else {
                textToSpeak = text.substring(0, 1900);
            }
            console.log(`Text truncated from ${text.length} to ${textToSpeak.length} characters`);
        }
        
        const response = await fetch('https://api.speechify.ai/v1/audio/speech', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                input: textToSpeak,
                voice_id: voiceId,
                audio_format: 'mp3',
                model: 'simba-3.5',
                options: {
                    text_normalization: false
                }
            })
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            console.error('Speechify API error:', errorData);
            throw new Error('Speechify API error');
        }
        
        // Speechify returns JSON with base64 audio_data
        const data = await response.json();
        
        if (!data.audio_data) {
            throw new Error('No audio_data in Speechify response');
        }
        
        // Convert base64 to buffer
        const audioBuffer = Buffer.from(data.audio_data, 'base64');
        
        res.set('Content-Type', 'audio/mpeg');
        res.send(audioBuffer);
        
    } catch (error) {
        console.error('Speak error:', error);
        res.status(500).json({ error: 'Speech synthesis failed', message: error.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
