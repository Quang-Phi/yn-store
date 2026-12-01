create table if not exists shop_meta (
  key text primary key,
  value text not null
);

create table if not exists content (
  key text primary key,
  body jsonb not null
);

create table if not exists accounts (
  id text primary key,
  name text not null,
  email text not null default '',
  phone text not null default '',
  password_hash text not null,
  created_at timestamptz not null
);

create unique index if not exists accounts_email_uq on accounts (email) where email <> '';
create unique index if not exists accounts_phone_uq on accounts (phone) where phone <> '';

create table if not exists sessions (
  token_hash text primary key,
  account_id text not null references accounts (id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists challenges (
  id text primary key,
  purpose text not null,
  target text not null,
  channel text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null,
  sent_at timestamptz not null,
  payload text not null,
  unique (purpose, target)
);

create table if not exists orders (
  code text primary key,
  body jsonb not null,
  created_at timestamptz not null
);

create table if not exists holds (
  order_code text not null references orders (code) on delete cascade,
  handle text not null,
  qty integer not null check (qty > 0 and qty <= 99),
  state text not null check (state in ('held', 'committed', 'released')),
  restorable boolean not null,
  expires_at timestamptz,
  primary key (order_code, handle)
);

create index if not exists holds_handle_idx on holds (handle);

create table if not exists idempotency (
  key text primary key,
  fingerprint text not null,
  code text not null references orders (code) on delete cascade
);

create table if not exists inventory (
  handle text primary key,
  on_hand integer not null check (on_hand >= 0 and on_hand <= 9999)
);
