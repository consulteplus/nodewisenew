/*
  NodeWise - Full Database Schema
  Includes: Users, Accounts, CRM (Leads, Deals), Inbound, Outbound, Integrations
*/

-- 1. Core Tables: Users & Accounts
-- -----------------------------------------------------------------------------
create table if not exists users (
    id uuid primary key default gen_random_uuid(),
    email varchar(255) unique not null,
    -- password_hash varchar(255) not null, -- Removing this, Supabase manages password hashes internaly
    name varchar(255) not null,
    avatar_url text,
    role varchar(50) default 'user', -- 'admin', 'user', 'viewer'
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    last_login_at timestamp with time zone
);

create table if not exists accounts (
    id uuid primary key default gen_random_uuid(),
    name varchar(255) not null,
    domain varchar(255),
    industry varchar(100),
    company_size varchar(50),
    logo_url text,
    settings jsonb default '{}'::jsonb,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create table if not exists account_users (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    user_id uuid references users(id) on delete cascade,
    role varchar(50) default 'member', -- 'owner', 'admin', 'member'
    created_at timestamp with time zone default now(),
    unique(account_id, user_id)
);

create index if not exists idx_users_email on users(email);
create index if not exists idx_account_users_account on account_users(account_id);
create index if not exists idx_account_users_user on account_users(user_id);


-- 2. CRM: Leads, Pipelines, Deals, Activities
-- -----------------------------------------------------------------------------
-- 2. CRM: Leads, Pipelines, Deals, Activities
-- -----------------------------------------------------------------------------
create table if not exists crm_leads (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    
    -- Basic Info
    name varchar(255) not null,
    email varchar(255),
    phone varchar(50),
    company varchar(255),
    job_title varchar(255),
    
    -- Source & Track
    source varchar(50) not null, -- 'inbound', 'outbound', 'manual'
    channel varchar(50), -- 'linkedin', 'website', 'email', 'cold_call'
    
    -- Qualification
    status varchar(50) default 'new', -- 'new', 'contacted', 'qualified', 'unqualified', 'converted'
    score integer default 0,
    
    -- Additional Data
    linkedin_url text,
    website text,
    location varchar(255),
    custom_fields jsonb default '{}'::jsonb,
    
    -- Timestamps
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    last_contacted_at timestamp with time zone,
    converted_at timestamp with time zone
);

create table if not exists crm_pipeline_stages (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    name varchar(100) not null,
    color varchar(50) default 'gray',
    order_index integer not null,
    is_active boolean default true,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create table if not exists crm_deals (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    lead_id uuid references crm_leads(id) on delete set null,
    stage_id uuid references crm_pipeline_stages(id) on delete set null,
    
    -- Deal Info
    title varchar(255) not null,
    value decimal(12, 2) not null default 0,
    currency varchar(3) default 'BRL',
    probability integer default 0, -- 0-100
    
    -- Status
    status varchar(50) default 'open', -- 'open', 'won', 'lost'
    
    -- Responsible
    owner_id uuid references users(id) on delete set null,
    
    -- Dates
    expected_close_date date,
    closed_at timestamp with time zone,
    
    -- Metrics
    days_in_current_stage integer default 0,
    
    -- Meta
    notes text,
    custom_fields jsonb default '{}'::jsonb,
    
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create table if not exists crm_lead_activities (
    id uuid primary key default gen_random_uuid(),
    lead_id uuid references crm_leads(id) on delete cascade,
    user_id uuid references users(id) on delete set null,
    
    type varchar(50) not null, -- 'email_sent', 'email_opened', 'call', 'meeting', 'note', 'linkedin_message'
    description text,
    metadata jsonb default '{}'::jsonb,
    
    created_at timestamp with time zone default now()
);

create table if not exists crm_deal_activities (
    id uuid primary key default gen_random_uuid(),
    deal_id uuid references crm_deals(id) on delete cascade,
    user_id uuid references users(id) on delete set null,
    
    type varchar(50) not null, -- 'stage_changed', 'note_added', 'email_sent', 'call', 'meeting'
    description text,
    metadata jsonb default '{}'::jsonb,
    
    created_at timestamp with time zone default now()
);

create table if not exists crm_tasks (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    
    title varchar(255) not null,
    description text,
    
    -- Relations
    lead_id uuid references crm_leads(id) on delete cascade,
    deal_id uuid references crm_deals(id) on delete cascade,
    assigned_to uuid references users(id) on delete set null,
    
    -- Status
    status varchar(50) default 'pending', -- 'pending', 'completed', 'cancelled'
    priority varchar(50) default 'medium', -- 'low', 'medium', 'high'
    
    -- Dates
    due_date timestamp with time zone,
    completed_at timestamp with time zone,
    
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Indices
create index if not exists idx_crm_leads_account on crm_leads(account_id);
create index if not exists idx_crm_leads_email on crm_leads(email);
create index if not exists idx_crm_pipeline_stages_account on crm_pipeline_stages(account_id);
create index if not exists idx_crm_deals_account on crm_deals(account_id);
create index if not exists idx_crm_deals_stage on crm_deals(stage_id);
create index if not exists idx_crm_lead_activities_lead on crm_lead_activities(lead_id);
create index if not exists idx_crm_tasks_account on crm_tasks(account_id);
create index if not exists idx_crm_tasks_status on crm_tasks(status);


-- 3. Outbound: Sequences & Campaigns
-- -----------------------------------------------------------------------------
create table if not exists outbound_sequences (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    
    name varchar(255) not null,
    description text,
    
    channel varchar(50) not null, -- 'email', 'linkedin', 'multi'
    is_active boolean default true,
    
    total_enrolled integer default 0,
    total_completed integer default 0,
    total_replied integer default 0,
    
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create table if not exists outbound_sequence_steps (
    id uuid primary key default gen_random_uuid(),
    sequence_id uuid references outbound_sequences(id) on delete cascade,
    
    order_index integer not null,
    delay_days integer default 0,
    
    channel varchar(50) not null,
    subject varchar(500),
    body text not null,
    
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create table if not exists outbound_sequence_enrollments (
    id uuid primary key default gen_random_uuid(),
    sequence_id uuid references outbound_sequences(id) on delete cascade,
    lead_id uuid references crm_leads(id) on delete cascade,
    
    status varchar(50) default 'active',
    current_step_index integer default 0,
    
    started_at timestamp with time zone default now(),
    completed_at timestamp with time zone,
    next_step_scheduled_at timestamp with time zone,
    
    emails_sent integer default 0,
    replied boolean default false,
    
    unique(sequence_id, lead_id)
);


-- 4. Inbound: Posts & Analytics
-- -----------------------------------------------------------------------------
create table if not exists inbound_posts (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    
    content text not null,
    platform varchar(50) not null, -- 'linkedin', 'twitter'
    
    status varchar(50) default 'draft',
    scheduled_at timestamp with time zone,
    published_at timestamp with time zone,
    
    external_post_id varchar(255),
    media_urls jsonb default '[]'::jsonb,
    
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

create table if not exists inbound_campaigns (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    
    name varchar(255) not null,
    description text,
    type varchar(50) not null, -- 'email', 'social'
    
    status varchar(50) default 'draft',
    
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    
    total_sent integer default 0,
    total_opened integer default 0,
    total_clicked integer default 0,
    
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);


-- 5. Integrations & Settings
-- -----------------------------------------------------------------------------
create table if not exists integrations (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references accounts(id) on delete cascade,
    
    provider varchar(50) not null, -- 'unipile', 'linkedin', 'gmail'
    credentials jsonb not null,
    is_active boolean default true,
    last_sync_at timestamp with time zone,
    settings jsonb default '{}'::jsonb,
    
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    
    unique(account_id, provider)
);

-- 6. Strategy & Onboarding (Wizard)
-- -----------------------------------------------------------------------------
create table if not exists strategy_wizard_state (
  user_id uuid not null primary key, -- Or account_id if wizard is per account
  content jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- User-specific UI Preferences (Theme, notifications, etc)
create table if not exists user_preferences (
  user_id uuid not null primary key,
  content jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
