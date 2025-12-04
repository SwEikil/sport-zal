# Як підключити MongoDB до SportZal API

## Крок 1: Запуск MongoDB

MongoDB встановлений, але не запущений. Запусти його:

```bash
# Запуск MongoDB сервісу
sudo systemctl start mongodb

# Автоматичний запуск при завантаженні системи
sudo systemctl enable mongodb

# Перевірка статусу
sudo systemctl status mongodb
```

Або якщо MongoDB запускається вручну:

```bash
mongod --dbpath /var/lib/mongodb
```

## Крок 2: Перевірка підключення

Перевір що MongoDB працює:

```bash
mongosh --eval "db.adminCommand('ping')"
```

Маєш побачити: `{ ok: 1 }`

## Крок 3: Налаштування .env файлу

Файл `.env` вже оновлений для MongoDB. Перевір його:

```bash
cd /home/sweikil/github/shablons/sport-zal/server
cat .env
```

Має містити:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=27017
DB_USER=
DB_PASSWORD=
DB_NAME=sportzal
CORS_ORIGIN=http://localhost:5173,http://localhost:4000
```

**Важливо:**
- `DB_PORT=27017` (стандартний порт MongoDB, не 3306!)
- `DB_USER` та `DB_PASSWORD` залиш порожніми для локальної MongoDB без автентифікації
- Якщо MongoDB налаштований з автентифікацією, додай дані користувача

## Крок 4: Встановлення залежностей

```bash
cd /home/sweikil/github/shablons/sport-zal/server
npm install
```

## Крок 5: Заповнення тестовими даними

```bash
npm run seed
```

Маєш побачити:
```
✅ Connected to MongoDB: sportzal
✅ Seeded members
✅ Seeded payments
✅ Seeded reviews
🎉 All seed data inserted successfully!
```

## Крок 6: Запуск API сервера

```bash
npm run dev
```

Маєш побачити:
```
✅ Connected to MongoDB: sportzal
SportZal API kjører på http://localhost:4000
```

## Крок 7: Тестування

Відкрий в браузері або через curl:

```bash
curl http://localhost:4000/api/health
```

Маєш отримати:
```json
{"status":"ok","timestamp":"2025-01-XX..."}
```

## Усунення проблем

### Помилка: "connect ECONNREFUSED 127.0.0.1:27017"
- MongoDB не запущений. Запусти: `sudo systemctl start mongodb`
- Перевір статус: `sudo systemctl status mongodb`

### Помилка: "MongoServerError: Authentication failed"
- Якщо MongoDB налаштований з автентифікацією, додай `DB_USER` та `DB_PASSWORD` в `.env`
- Для локальної розробки можна запустити MongoDB без автентифікації

### Помилка: "Cannot find module 'mongodb'"
- Встанови залежності: `npm install`

### Помилка при seed: "MongoNetworkError"
- Переконайся що MongoDB запущений: `sudo systemctl status mongodb`
- Перевір що порт 27017 відкритий: `netstat -tuln | grep 27017`

## Швидка перевірка всіх кроків

```bash
# 1. Запуск MongoDB (потрібен sudo)
sudo systemctl start mongodb

# 2. Перевірка підключення
mongosh --eval "db.adminCommand('ping')"

# 3. Перехід в папку сервера
cd /home/sweikil/github/shablons/sport-zal/server

# 4. Встановлення залежностей (якщо ще не встановлено)
npm install

# 5. Заповнення тестовими даними
npm run seed

# 6. Запуск API
npm run dev
```

