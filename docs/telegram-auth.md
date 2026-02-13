# Telegram Login

Авторизация через Telegram позволяет пользователям входить в виджет комментариев через свой Telegram-аккаунт.

## Как это работает

1. Пользователь нажимает "Continue with Telegram" в виджете
2. Открывается popup с авторизацией на oauth.telegram.org
3. Пользователь подтверждает вход в Telegram
4. Telegram редиректит на callback-эндпоинт Talksy с данными пользователя в query-параметрах (`id`, `first_name`, `hash` и т.д.)
5. Сервер верифицирует подпись (HMAC-SHA256) и создаёт/находит пользователя
6. Popup отправляет JWT-токен в родительское окно через `postMessage` и закрывается

### Отличия от GitHub OAuth

- Telegram не использует client_id/secret — только **bot token**
- Нет обмена code→token — данные пользователя приходят сразу в callback query params
- Верификация через HMAC-SHA256, а не через обращение к API провайдера
- Telegram **не предоставляет email** — генерируется placeholder `<telegram_id>@telegram.talksy`

## Настройка

### 1. Создайте бота в Telegram

1. Откройте [@BotFather](https://t.me/BotFather) в Telegram
2. Отправьте команду `/newbot`
3. Введите имя бота (например, `Talksy Comments Bot`)
4. Введите username бота (например, `talksy_comments_bot`)
5. Скопируйте **bot token** (формат: `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`)

### 2. Настройте домен для Login Widget

1. В чате с [@BotFather](https://t.me/BotFather) отправьте `/mybots`
2. Выберите вашего бота
3. Нажмите **Bot Settings → Domain**
4. Укажите домен вашего сайта (например, `example.com`)

Для локальной разработки укажите `localhost`.

### 3. Добавьте переменную окружения

В файл `.env`:

```env
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
```

## Переменные окружения

| Переменная | Обязательна | Описание |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Нет | Bot token от @BotFather |

Если переменная не задана, кнопка Telegram Login будет возвращать ошибку 501.

## Данные пользователя

При авторизации через Telegram Talksy получает:

- **telegramId** — уникальный ID пользователя Telegram
- **displayName** — составляется из `first_name` + `last_name` (или `username`)
- **avatarUrl** — фото профиля (если доступно)
- **email** — placeholder `<telegram_id>@telegram.talksy` (Telegram не предоставляет реальный email)

## Безопасность

- Данные из callback верифицируются через HMAC-SHA256 с использованием SHA256-хэша bot token
- Проверяется свежесть `auth_date` — данные старше 5 минут отклоняются
- Bot token никогда не передаётся на клиент — в redirect URL используется только `bot_id` (числовая часть до `:`)
