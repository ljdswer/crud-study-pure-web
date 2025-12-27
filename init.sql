create extension if not exists "uuid-ossp";

create table profiles (
    id serial primary key,
    name text unique
);

create table managers (
    id serial primary key,
    name text,
    profile int references profiles(id)
);

create table companies (
    id text primary key,
    name text,
    profile int references profiles(id),
    manager int references managers(id)
);

insert into profiles (name) values
('Кредитование'),
('Страхование титула (от Долиной)'),
('Страхование жизни');

insert into managers (name, profile) values
('Андрей', 1),
('Иван', 2),
('Петр', 3);

insert into companies (id, name, profile, manager) values
(uuid_generate_v4(), 'ИП Лурье', 2, 1),
(uuid_generate_v4(), 'ООО "Вок номер два"', 2, 2),
(uuid_generate_v4(), 'АО "Аоаоаоаоаоа"', 3, 3);
