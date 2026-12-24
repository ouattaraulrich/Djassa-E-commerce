-- PostgreSQL. Montants en FCFA entiers. Le serveur recalcule prix, remise et livraison : ne jamais croire ceux du navigateur.
create type user_role as enum ('client', 'admin');
create type order_status as enum ('en-attente-de-paiement', 'payee', 'expediee', 'livree', 'annulee');

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null,
  phone text,
  role user_role not null default 'client',
  created_at timestamptz not null default now()
);
create table products (
  id text primary key,                       -- 'sac-etoile'
  name text not null, tagline text not null, description text not null,
  details text[] not null default '{}',
  category text not null, collection text not null,
  price integer not null check (price >= 0),
  popularity integer not null default 0, is_new boolean not null default false, active boolean not null default true,
  colors jsonb not null, sizes text[] not null default '{}', backdrop text not null, on_dark boolean not null default false,
  stock integer not null check (stock >= 0)  -- décrémenter dans la transaction qui crée la commande
);
create table orders (
  id text primary key,
  user_id uuid references users(id),         -- nul : commande sans compte
  status order_status not null default 'en-attente-de-paiement',
  customer jsonb not null, payment_method text not null,
  subtotal integer not null, discount integer not null, shipping integer not null, total integer not null,
  created_at timestamptz not null default now()
);
create table order_lines (
  order_id text not null references orders(id) on delete cascade,
  product_id text not null references products(id),
  color text not null, size text, quantity integer not null check (quantity > 0),
  unit_price integer not null                -- prix au moment de l'achat
);
create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references orders(id),
  provider text not null, provider_ref text not null, amount integer not null, status text not null,
  created_at timestamptz not null default now(),
  unique (provider, provider_ref)            -- un même webhook reçu deux fois ne compte qu'une fois
);
create index on orders (user_id); create index on order_lines (order_id); create index on payments (order_id);
