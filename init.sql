create extension if not exists "uuid-ossp";

create table profiles (
    id serial primary key,
    name text unique
);

create table managers (
    id text primary key,
    name text,
    profile int references profiles(id),
    company_limit int
);

create table companies (
    id text primary key,
    name text,
    profile int references profiles(id),
    manager text references managers(id)
);

insert into profiles (name) values
('Кредитование'),
('Страхование титула (от Долиной)'),
('Страхование жизни');

insert into managers (id, name, profile, company_limit) values
('A', 'Андрей', 2, 2),
('B', 'Иван', 2, 3),
('C', 'Петр', 3, 4);

insert into companies (id, name, profile, manager) values
(uuid_generate_v4(), 'ИП Лурье', 2, 'B'),
(uuid_generate_v4(), 'ООО "Вок номер два"', 2, 'A'),
(uuid_generate_v4(), 'АО "Аоаоаоаоаоа"', 3, 'C');

create or replace function create_company(name text, manager_id text) returns setof companies as $$
declare
    manager_profile int;
    company_count int;
begin
    select count(id) into company_count from companies c where c.manager = manager_id;
    if company_count >= (select company_limit from managers where id = manager_id) then
        return;
    end if;
    select profile into manager_profile from managers where id = manager_id;
    return query insert into companies (id, name, manager, profile) values (uuid_generate_v4(), name, manager_id, manager_profile) returning *;
end;
$$ language plpgsql;

create or replace function move_company(manager_id text, company_id text) returns setof companies as $$
declare
    manager_profile int;
    company_profile int;
    company_count int;
begin
    select count(id) into company_count from companies c where c.manager = manager_id;
    if company_count >= (select company_limit from managers where id = manager_id) then
        return;
    end if;
    select profile into manager_profile from managers where id = manager_id;
    select profile into company_profile from companies where id = company_id;
    if company_profile != manager_profile then
        return;
    end if;
    return query update companies set manager = manager_id where id = company_id returning *;
end;
$$ language plpgsql;

create or replace function update_manager(manager_id text, manager_profile int, manager_name text, new_company_limit int) returns setof managers as $$
declare
    company_count int;
    old_manager_profile int;
begin
    select count(id) into company_count from companies c where c.manager = manager_id;
    select profile into old_manager_profile from managers where id = manager_id;

    if company_count > new_company_limit then
        return;
    end if;

    if manager_profile != old_manager_profile AND company_count > 0 then
        return;
    end if;

    return query update managers set name = manager_name, profile = manager_profile, company_limit = new_company_limit where id = manager_id returning *;
end;
$$ language plpgsql;
