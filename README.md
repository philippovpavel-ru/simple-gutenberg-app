# test_avtograph

Локальное окружение WordPress в Docker и плагин **«Импорт статей из API»** — просмотр статей из тестового API и публикация выбранных на сайт.

## Состав проекта

| Компонент | Описание |
|-----------|----------|
| `docker-compose.yml` | WordPress, MySQL, phpMyAdmin |
| `phpavel-import-articles/` | Плагин импорта статей |

## Требования

- [Docker](https://www.docker.com/) и Docker Compose
- [Node.js](https://nodejs.org/) — только для сборки фронтенда плагина

## Быстрый старт

### 1. Запуск окружения

```bash
docker compose up -d
```

### 2. Установка WordPress

Откройте http://localhost:8000 и пройдите стандартную установку WordPress.

### 3. Активация плагина

В админке: **Плагины → Импорт статей из API → Активировать**.

### 4. Сборка фронтенда плагина

Плагин подключает собранные файлы из папки `build/`. Перед первым использованием:

```bash
cd phpavel-import-articles
npm install
npm run build
```

### 5. Использование

**Инструменты → Импорт статей**

1. Укажите количество записей (минимум 1, по умолчанию 5).
2. Нажмите **«Получить статьи»** — загрузятся случайные записи из [JSONPlaceholder](https://jsonplaceholder.typicode.com/).
3. Нажмите **«Опубликовать»** у нужной строки — на сайте создаётся черновик с миниатюрой.

## Сервисы

| Сервис | URL | Назначение |
|--------|-----|------------|
| WordPress | http://localhost:8000 | Сайт и админка |
| phpMyAdmin | http://localhost:8181 | Управление БД |
| MySQL | `localhost:3310` | База данных (вне Docker-сети) |

### Учётные данные БД

| Параметр | Значение |
|----------|----------|
| Host (внутри Docker) | `mysql:3306` |
| Host (с хоста) | `localhost:3310` |
| Database | `wordpress-db` |
| User | `wordpress` |
| Password | `wordpress` |
| Root password | `wordpress` |

## Плагин: возможности

- Раздел **Инструменты → Импорт статей**
- Загрузка случайных постов с `https://jsonplaceholder.typicode.com/posts`
- Превью миниатюры из `https://jsonplaceholder.typicode.com/photos` (подбор по `albumId` = `id` поста)
- Публикация выбранной статьи как черновика (`draft`) со featured image
- Админ-интерфейс на **React** (`@wordpress/element`, `@wordpress/components`)
- Стили на **SCSS**, сборка через **webpack** (`@wordpress/scripts`)
- PHP-классы в namespace `Phpavel\ImportArticles`

## Разработка плагина

```bash
cd phpavel-import-articles

# Установка зависимостей (один раз)
npm install

# Сборка для продакшена
npm run build

# Watch-режим при разработке UI
npm run start
```

После изменений в `src/` нужно пересобрать бандл (`npm run build`) или держать запущенным `npm run start`.

### Структура плагина

```
phpavel-import-articles/
├── phpavel-import-articles.php   # Точка входа
├── includes/
│   ├── class-admin-page.php      # Страница в админке
│   ├── class-ajax-handler.php    # AJAX: загрузка и публикация
│   ├── class-api-client.php      # Работа с JSONPlaceholder API
│   └── class-post-creator.php    # Создание черновика и миниатюры
├── src/admin/                    # Исходники React + SCSS
│   ├── index.js
│   ├── App.js
│   ├── api.js
│   ├── style.scss
│   └── ArticlesTable.js
└── build/                        # Собранные JS/CSS (генерируется npm run build)
    ├── admin.js
    ├── admin.asset.php
    ├── style-admin.css
    └── style-admin-rtl.css
```

## Полезные команды Docker

```bash
# Запуск
docker compose up -d

# Остановка
docker compose down

# Логи WordPress
docker compose logs -f wordpress

# Права на uploads (если миниатюры не загружаются)
docker exec test_avtograph-wordpress-1 chown -R www-data:www-data /var/www/html/wp-content/uploads
```

## Автор

Филиппов Павел — https://philippovpavel.ru
