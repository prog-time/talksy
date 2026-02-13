# GitHub OAuth

Авторизация через GitHub позволяет пользователям входить в виджет комментариев через свой GitHub-аккаунт.

## Как это работает

1. Пользователь нажимает "Continue with GitHub" в виджете
2. Открывается popup с авторизацией на github.com
3. После подтверждения GitHub редиректит на callback-эндпоинт Talksy
4. Сервер обменивает authorization code на access token, получает профиль пользователя
5. Создаётся (или обновляется) пользователь в БД, генерируется JWT
6. Popup отправляет токен в родительское окно через `postMessage` и закрывается

## Настройка

### 1. Создайте OAuth App на GitHub

1. Перейдите в [Settings → Developer settings → OAuth Apps → New OAuth App](https://github.com/settings/developers)
2. Заполните поля:
   - **Application name** — произвольное (например, `Talksy Comments`)
   - **Homepage URL** — URL вашего сайта (например, `https://example.com`)
   - **Authorization callback URL** — `https://<ваш-домен>/api/auth/github/callback`
3. Нажмите **Register application**
4. Скопируйте **Client ID**
5. Нажмите **Generate a new client secret** и скопируйте секрет

### 2. Добавьте переменные окружения

В файл `.env`:

```env
GITHUB_CLIENT_ID=ваш_client_id
GITHUB_CLIENT_SECRET=ваш_client_secret
```

### 3. Для локальной разработки

Callback URL должен совпадать с тем, что указан в GitHub OAuth App. Для локальной разработки:

- **Authorization callback URL**: `http://localhost:3000/api/auth/github/callback`

## Переменные окружения

| Переменная | Обязательна | Описание |
|---|---|---|
| `GITHUB_CLIENT_ID` | Нет | Client ID из GitHub OAuth App |
| `GITHUB_CLIENT_SECRET` | Нет | Client Secret из GitHub OAuth App |

Если переменные не заданы, кнопка GitHub OAuth будет возвращать ошибку 501.

## Данные пользователя

При авторизации через GitHub Talksy получает:

- **email** — primary verified email (или из `/user/emails`, если email приватный)
- **displayName** — имя из профиля GitHub или login
- **avatarUrl** — аватар GitHub
- **githubId** — уникальный ID пользователя GitHub

Если пользователь с таким email уже существует, GitHub-аккаунт привязывается к существующему пользователю.
