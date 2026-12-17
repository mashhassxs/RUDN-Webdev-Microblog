INSERT INTO users (email, display_name) VALUES
  ('anna@example.com', 'Анна'),
  ('boris@example.com', 'Борис'),
  ('vera@example.com', 'Вера');

INSERT INTO posts (title, body, author_id) VALUES
  (
    'Первый пост',
    'Привет, микроблог!',
    (SELECT id FROM users WHERE email = 'anna@example.com')
  ),
  (
    'Express и слои',
    'Роуты, контроллеры, сервисы и репозитории.',
    (SELECT id FROM users WHERE email = 'anna@example.com')
  ),
  (
    'PostgreSQL без ORM',
    'Пишем SQL руками через драйвер pg.',
    (SELECT id FROM users WHERE email = 'boris@example.com')
  ),
  (
    'Валидация вручную',
    'Проверяем тело запроса в промежуточных функциях.',
    (SELECT id FROM users WHERE email = 'boris@example.com')
  ),
  (
    'Лента постов',
    'Фильтры, поиск, сортировка и постраничный вывод.',
    (SELECT id FROM users WHERE email = 'vera@example.com')
  );

INSERT INTO comments (post_id, author_id, body) VALUES
  (
    (SELECT id FROM posts WHERE title = 'Первый пост'),
    (SELECT id FROM users WHERE email = 'boris@example.com'),
    'Отличный пост!'
  ),
  (
    (SELECT id FROM posts WHERE title = 'Первый пост'),
    (SELECT id FROM users WHERE email = 'vera@example.com'),
    'Добро пожаловать.'
  ),
  (
    (SELECT id FROM posts WHERE title = 'Express и слои'),
    (SELECT id FROM users WHERE email = 'boris@example.com'),
    'Слои помогают читать код.'
  ),
  (
    (SELECT id FROM posts WHERE title = 'PostgreSQL без ORM'),
    (SELECT id FROM users WHERE email = 'anna@example.com'),
    'Параметризованные запросы обязательны.'
  ),
  (
    (SELECT id FROM posts WHERE title = 'Лента постов'),
    (SELECT id FROM users WHERE email = 'anna@example.com'),
    'Жду продолжения.'
  );
