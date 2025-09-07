const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
require('dotenv').config();
const {CronJob} = require('cron');
const path = require('path');

const token = process.env.TELEGRAM_BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

const db = require('./db')
const BotMess = require('./bot_mess')

bot.on('callback_query', async (msg) => {
    console.log(msg)
    const b = new BotMess(msg.from.id, msg.message.chat.id, msg.from.username, await bot.getMe(), bot, db)
    b.hundler_call_back(msg.data, msg)
})

bot.on('message', async (msg) => {
    const b = new BotMess(msg.from.id, msg.chat.id, msg.from.username, await bot.getMe(), bot, db)
    b.hundler(msg.text)
})


const app = express();

app.use(express.json({ limit: '20mb' }));

app.get('/', async (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/ping', async (req, res) => {
    res.send(`pong`)
});

app.post('/notify', express.json(), async (req, res) => {
    const { message, pass, imageBase64, imageName } = req.body;
    if (pass != token) {
        res.send('wrong!')
        return
    }
    const reply_markup = {
        keyboard: main_menu,
        resize_keyboard: true,
        one_time_keyboard: false
    }
    let users = await getUsers() 
    if (imageBase64) {
        // Декодируем base64 в Buffer
        const buffer = Buffer.from(imageBase64, 'base64');
        for(let i = 0; i < users.length; i++) {
            await bot.sendPhoto(users[i].telegram_id, buffer, {
                caption: message || '',
                filename: imageName || 'image.jpg',
                reply_markup,
                parse_mode: 'HTML'
            });
        }
        res.send('Изображение и сообщение отправлены!');
    } else {
        for(let i = 0; i < users.length; i++) {
            bot.sendMessage(users[i].telegram_id, message, {
                reply_markup,
                parse_mode: 'HTML'
            });
        }
        res.send('ok');
    }
});

app.listen(3000, () => {
    console.log('Сервер запущен на http://localhost:3000');
    console.log('REGISTER CRON')
    // const cronFunc = async () => {
    //     try {
    //         let a = await fetch(process.env.PING_LINK, {
    //             method: 'POST'
    //         })
    //         a = await a.text()
    //         console.log(a)
    //     } catch(e) {
    //         console.log(e)
    //     }
    // }
    // cronFunc()
    // new CronJob(
    //     '*/5 * * * *',//'0 * * * *'
    //     async function () {
    //         console.log('RUN CRON JOB')
    //         cronFunc()
    //     }, // onTick
    //     null, // onComplete
    //     true // start
    // )  
});