# Налаштування MongoDB та бази даних

## 1. Налаштування .env файлу

Файл `.env` вже існує. Перевір або онови його з правильними даними для підключення до MongoDB:

```bash
cd /home/sweikil/github/shablons/sport-zal/server
nano .env  # або використай будь-який редактор
```

Приклад вмісту `.env`:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=27017
DB_USER=                    # залиш порожнім для локальної MongoDB без автентифікації
DB_PASSWORD=                # залиш порожнім для локальної MongoDB без автентифікації
DB_NAME=sportzal
CORS_ORIGIN=http://localhost:5173,http://localhost:4000
```

**Важливо:**
- `DB_HOST` - адреса MongoDB сервера (зазвичай `localhost`)
- `DB_PORT` - порт MongoDB (стандартний `27017`)
- `DB_USER` та `DB_PASSWORD` - залиш порожніми для локальної MongoDB без автентифікації. Якщо MongoDB налаштований з автентифікацією, вкажи дані користувача.
- `DB_NAME` - назва бази даних (буде створена автоматично)
- `CORS_ORIGIN` - дозволені домени для CORS (через кому, без пробілів)

## 2. Встановлення та запуск MongoDB

### Linux (Arch/Ubuntu/Debian):

```bash
# Arch Linux
sudo pacman -S mongodb-bin

# Ubuntu/Debian
sudo apt-get install mongodb

# Запуск MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb  # для автозапуску
```

### macOS:

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Windows:

Завантаж MongoDB Community Server з [mongodb.com](https://www.mongodb.com/try/download/community) та встанови.

## 3. Виконання seed.js для заповнення тестовими даними

Після налаштування `.env` та запуску MongoDB:

```bash
cd /home/sweikil/github/shablons/sport-zal/server
npm install  # якщо ще не встановлено
npm run seed
```

Скрипт автоматично:
- Підключиться до MongoDB
- Створить базу даних `sportzal` (якщо не існує)
- Створить колекції: `members`, `payments`, `reviews`
- Додасть тестові дані

## 4. Перевірка що все працює

### Перевір підключення до MongoDB:

```bash
# Через MongoDB shell (якщо встановлений)
mongosh
use sportzal
show collections
```

Або через Node.js:

```bash
node -e "import('./db/pool.js').then(m => m.connectDB().then(() => console.log('OK')).catch(e => console.error(e)))"
```

### Перевір тестові дані:

```bash
mongosh
use sportzal
db.members.find().pretty()
```

Маєш побачити 5 записів (Nora, Julian, Sara, Markus, Eira).

## 5. Запуск API сервера

Після налаштування `.env` та виконання `npm run seed`:

```bash
cd /home/sweikil/github/shablons/sport-zal/server
npm install  # якщо ще не встановлено
npm run dev  # або npm start
```

Сервер має запуститися на `http://localhost:4000` і вивести:
```
✅ Connected to MongoDB: sportzal
SportZal API kjører på http://localhost:4000
```

## 6. Тестування API

Відкрий в браузері або через curl:

```bash
curl http://localhost:4000/api/health
```

Маєш отримати:
```json
{"status":"ok","timestamp":"2025-01-XX..."}
```

## Усунення проблем

### Помилка: "MongoServerError: connect ECONNREFUSED"
- Перевір що MongoDB сервер запущений: `sudo systemctl status mongodb` (Linux) або `brew services list` (macOS)
- Перевір `DB_HOST` та `DB_PORT` в `.env`

### Помилка: "Authentication failed"
- Якщо MongoDB налаштований з автентифікацією, перевір `DB_USER` та `DB_PASSWORD` в `.env`
- Для локальної розробки можна запустити MongoDB без автентифікації

### Помилка CORS
- Додай свій домен в `CORS_ORIGIN` в `.env`
- Для локальної розробки: `CORS_ORIGIN=http://localhost:5173,http://localhost:4000`

### MongoDB не запускається
- Перевір логи: `sudo journalctl -u mongodb` (Linux) або `brew services info mongodb-community` (macOS)
- Переконайся що порт 27017 не зайнятий іншим процесом
