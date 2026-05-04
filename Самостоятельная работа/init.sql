CREATE DATABASE userdb;

\c userdb;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    age INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, age) VALUES 
('Иван Петров', 'ivan@example.com', 25),
('Мария Сидорова', 'maria@example.com', 30)
ON CONFLICT (email) DO NOTHING;