# UNDERTRACKER.RU — Каталог русскоязычных артистов и релизов

Полнофункциональный многостраничный музыкальный веб-портал и CMS на **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** и **Prisma ORM**.

## Основные возможности

- **Публичная часть (Dark Modern Music Editorial):**
  - Главная страница (`/`) с каталогом артистов, мультижанровыми фильтрами, поиском, сортировкой, пагинацией и карточками с индивидуальными обоями и настраиваемым затемнением.
  - Страницы артистов (`/artists/[slug]`) с большим фоновым блоком, биографией, ключевыми релизами, полной дискографией, площадками и соцсетями.
  - Каталог релизов (`/releases`) и детальные страницы релизов (`/releases/[slug]`) с треклистом, участниками (продюсеры, авторы, звукорежиссёры), лейблом и расширяемыми полями.
  - Динамический раздел жанров (`/genres`, `/genres/[slug]`), управляемый из админ-панели.
  - Быстрый глобальный поиск (`Ctrl+K` / `/search`), SEO (`sitemap.xml`, `robots.txt`, Open Graph, уникальные `metadata`), кастомная страница 404.
- **Административная панель (`/admin`):**
  - Защита авторизацией (`HttpOnly` JWT-сессии + `bcryptjs` + Next.js Middleware).
  - Полный CRUD для артистов, релизов и жанров.
  - Загрузка изображений (аватары, обои карточек, обложки релизов) с проверкой сигнатур файлов (magic bytes) и размера.
  - Постоянное хранение изображений: из коробки в базе данных (`MediaAsset`, отдача через `/api/media/[id]`) либо в S3-совместимом хранилище (Yandex Object Storage, Cloudflare R2, AWS S3, MinIO).

---

## Быстрый запуск (локально)

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Скопируйте `.env.example` в `.env` и при необходимости измените значения:
   ```bash
   cp .env.example .env
   ```

3. Сгенерируйте Prisma Client, примените схему и загрузите демонстрационные данные + учётную запись администратора:
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

4. Запустите сервер разработки:
   ```bash
   npm run dev
   ```

5. Откройте в браузере:
   - Публичный сайт: `http://localhost:3000`
   - Админ-панель: `http://localhost:3000/admin`
   - Данные входа по умолчанию задаются переменными `ADMIN_EMAIL` и `ADMIN_PASSWORD` в `.env` (после запуска `npx prisma db seed`).

---

## Переход на PostgreSQL в production

Схема `prisma/schema.prisma` полностью совместима с PostgreSQL:

1. В `prisma/schema.prisma` измените `provider`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Укажите строку подключения PostgreSQL в `.env`:
   ```env
   DATABASE_URL="postgresql://undertracker:password@localhost:5432/undertracker?schema=public"
   ```
3. Примените миграции/схему и сид:
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

## Подключение S3-хранилища в production

Для хранения загружаемых изображений в объектном хранилище (Cloudflare R2, Yandex Object Storage, AWS S3) задайте в `.env`:

```env
STORAGE_DRIVER="s3"
S3_BUCKET="undertracker-media"
S3_REGION="ru-central1"
S3_ENDPOINT="https://storage.yandexcloud.net"
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."
S3_PUBLIC_BASE_URL="https://storage.yandexcloud.net/undertracker-media"
```

По умолчанию (`STORAGE_DRIVER="database"`) изображения сохраняются в таблице `MediaAsset` базы данных и отдаются по маршруту `/api/media/[id]`, поэтому не теряются при перезапусках контейнера.
