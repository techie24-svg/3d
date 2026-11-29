create table if not exists products (
  id serial primary key,
  slug text unique not null,
  name text not null,
  category text not null,
  description text not null default '',
  base_price_inr integer not null check (base_price_inr >= 0),
  max_length integer not null check (max_length >= 0),
  image_url text,
  text_zone jsonb not null default '{"x":10,"y":35,"w":80,"h":30}',
  image_zone jsonb,
  allows_image boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table products add column if not exists shape text not null default 'keychain';
alter table products add column if not exists audiences text[] not null default '{}';
alter table products add column if not exists badge text;
alter table products add column if not exists cover_url text;
alter table products add column if not exists sort_order integer not null default 0;

create table if not exists requests (
  id text primary key,
  product_id integer references products(id),
  customer_name text not null,
  phone text not null,
  note text not null default '',
  config jsonb not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table requests alter column product_id drop not null;

create index if not exists requests_created_idx on requests (created_at desc);

create table if not exists categories (
  id serial primary key,
  name text unique not null,
  emoji text not null default '🎁',
  tagline text not null default '',
  sort_order integer not null default 0
);

insert into categories (name, emoji, sort_order)
select c.category,
       case
         when lower(c.category) like '%key%' then '🔑'
         when lower(c.category) like '%lamp%' or lower(c.category) like '%frame%' then '💡'
         when lower(c.category) like '%decor%' or lower(c.category) like '%desk%' then '🏠'
         when lower(c.category) like '%award%' or lower(c.category) like '%corporate%' then '🏆'
         when lower(c.category) like '%kitchen%' or lower(c.category) like '%cookie%' then '🍪'
         else '🎁'
       end,
       row_number() over (order by c.first_id)
from (select category, min(id) as first_id from products group by category) c
on conflict (name) do nothing;

create table if not exists site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
