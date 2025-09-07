class BotMess {
    constructor(uid, cid, uname, bdata, b, db) {
        this.userId = uid
        this.chatId = cid
        this.userName = uname
        this.botData = bdata
        this.bot = b
        this.db = db
    }

    userId = null
    chatId = null
    userName = null
    botData = null

    bot = null

    db = null

    main_menu = [['Создать группу ✨', 'Мои группы 👥']]

    back_to_main = [['В главное меню 🔙']]

    reply_markup_keyboard = {
        keyboard: this.main_menu,
        resize_keyboard: true,
        one_time_keyboard: false
    }
    reply_markup_inline_keyboard = {
        inline_keyboard: this.main_menu,
    }

    actions = [
        {
            trigger: 'undef',
            async action(b) {
                b.bot.sendMessage(b.chatId, 'Не могу ответить, выбери что тебе нужно и я обязательно помогу!')
            }
        },
        {
            trigger: 'В главное меню 🔙',
            async action(b) {
                b.bot.sendMessage(b.chatId, 'Вы в главном меню!', {
                    reply_markup: b.reply_markup_keyboard
                })
            }
        },
        {
            trigger: 'Создать группу ✨',
            async action(b) {
                b.bot.sendMessage(b.chatId, 'test')
            }
        },
        {
            trigger: 'Мои группы 👥',
            async action(b) {
                b.logger(`Получаем группы`)
                let partys = await b.db.getPartys(b.userId)
                b.logger(`Получили группы ${JSON.stringify(partys)}`)
                b.back_to_main = []
                partys.forEach((p) => {
                    b.back_to_main.push({ text: `${p.name}`, callback_data: `getparty_${p.id}` })
                })
                b.back_to_main = b.chunkArray(b.back_to_main, 2)
                b.reply_markup_inline_keyboard.inline_keyboard = b.back_to_main
                b.bot.sendMessage(b.chatId, `Ваши группы: ${partys.map((p, p_i) => {
                    let str = `${p.name}${p_i + 1 == partys.length? '.': ', '}`
                    return str
                })}`, {
                    reply_markup: b.reply_markup_inline_keyboard
                })
            }
        },
        {
            trigger: 'Удалить группу | ',
            async action(b, entity) {
                b.bot.sendMessage(b.chatId, `Будет удалена ${entity}`)
            }
        }
    ]

    callbacks = [
        {
            trigger: 'undef',
            async action(b) {
                b.bot.sendMessage(b.chatId, 'Кнопка еще не работает, попробуй позже!')
            }
        },
        {
            trigger: 'getparty_',
            async action(b, entity, data) {
                b.reply_markup_inline_keyboard.inline_keyboard = [
                    [{ text: `Посмотреть участников`, callback_data: `getusers_${entity}` }],
                    [{ text: `Добавить желание`, callback_data: `addwish_${entity}` }],
                    [{ text: `Посмотреть мои желания`, callback_data: `getwish_${entity}` }]
                ]
                b.bot.editMessageText(`Группа с id ${entity}`, {
                    chat_id: b.chatId,
                    message_id: data.message.message_id,
                    reply_markup: b.reply_markup_inline_keyboard
                })
            }
        }
    ]

    logger(msg) {
        console.log(`${new Date().toUTCString()} | Чат ${this.chatId} | Пользователь ${this.userName} ${this.userId} | ${msg}`)
    }

    chunkArray(array, chunkSize) {
        const result = [];
        for (let i = 0; i < array.length; i += chunkSize) {
            result.push(array.slice(i, i + chunkSize));
        }
        return result;
    }

    async hundler(msg) {
        let count = 0
        for(let i = 0; i < this.actions.length; i++) {
            let act = this.actions[i]
            if(msg == act.trigger) {
                count++
                this.logger(`Выполняем действие ${act.trigger}`)
                act.action(this)
                return
            }
            if(msg.includes(act.trigger)) {
                count++
                this.logger(`Выполняем действие ${act.trigger}`)
                act.action(this, msg.split(' | ')[1])
                return
            }
        }
        if(!count) {
            this.hundler('undef')
            // this.logger(`Непонятный запрос ${msg}`)
            // this.bot.sendMessage(this.chatId, 'Не могу ответить, выбери что тебе нужно и я обязательно помогу!')
        }
    }

    async hundler_call_back(msg, data) {
        let count = 0
        for(let i = 0; i < this.callbacks.length; i++) {
            let callback = this.callbacks[i]
            if(msg.includes(callback.trigger)) {
                count++
                this.logger(`Выполняем callback ${callback.trigger}`)
                callback.action(this, msg.split('_')[1], data)
                return
            }
        }
        if(!count) {
            this.hundler_call_back('undef')
            // this.logger(`Непонятный запрос ${msg}`)
            // this.bot.sendMessage(this.chatId, 'Не могу ответить, выбери что тебе нужно и я обязательно помогу!')
        }
    }
}

module.exports = BotMess