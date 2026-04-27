-- Drop tables if they exist to start fresh
DROP TABLE IF EXISTS public.messages CASCADE;
DROP TABLE IF EXISTS public.conversations CASCADE;
DROP TABLE IF EXISTS public.bookings CASCADE;
DROP TABLE IF EXISTS public.user_locations CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Enable PostGIS extension for location support
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  age TEXT,
  gender TEXT,
  contact_number TEXT,
  address TEXT,
  user_type TEXT CHECK (user_type IN ('client', 'worker')),
  field TEXT,
  hourly_rate NUMERIC,
  profile_picture TEXT,
  is_verified BOOLEAN DEFAULT false,
  coin_balance NUMERIC DEFAULT 0,
  location TEXT,
  last_seen TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create conversations table
CREATE TABLE public.conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  worker_id UUID REFERENCES auth.users(id),
  client_id UUID REFERENCES auth.users(id),
  client_name TEXT,
  worker_name TEXT,
  status TEXT DEFAULT 'pending',
  date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create messages table
CREATE TABLE public.messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES auth.users(id),
  sender_name TEXT,
  message TEXT,
  image_url TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id TEXT UNIQUE,
  worker_id UUID REFERENCES auth.users(id),
  worker_name TEXT,
  client_id UUID REFERENCES auth.users(id),
  client_name TEXT,
  date TEXT,
  time TEXT,
  service TEXT,
  status TEXT DEFAULT 'pending',
  total_amount NUMERIC,
  hours NUMERIC,
  is_paid BOOLEAN DEFAULT false,
  payment_method TEXT,
  coins_amount NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create user_locations table
CREATE TABLE public.user_locations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  address TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create indexes
CREATE INDEX profiles_user_type_idx ON public.profiles(user_type);
CREATE INDEX profiles_field_idx ON public.profiles(field);
CREATE INDEX conversations_worker_id_idx ON public.conversations(worker_id);
CREATE INDEX conversations_client_id_idx ON public.conversations(client_id);
CREATE INDEX messages_conversation_id_idx ON public.messages(conversation_id);
CREATE INDEX bookings_worker_id_idx ON public.bookings(worker_id);
CREATE INDEX bookings_client_id_idx ON public.bookings(client_id);
CREATE INDEX user_locations_user_id_idx ON public.user_locations(user_id);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_locations ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Anyone can view profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (true);

-- Create policies for conversations
CREATE POLICY "Users can view their conversations" ON public.conversations FOR SELECT USING (worker_id = auth.uid() OR client_id = auth.uid());
CREATE POLICY "Users can create conversations" ON public.conversations FOR INSERT WITH CHECK (worker_id = auth.uid() OR client_id = auth.uid());
CREATE POLICY "Users can update their conversations" ON public.conversations FOR UPDATE USING (worker_id = auth.uid() OR client_id = auth.uid());

-- Create policies for messages
CREATE POLICY "Users can view messages in their conversations" ON public.messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.conversations 
    WHERE conversations.id = messages.conversation_id 
    AND (conversations.worker_id = auth.uid() OR conversations.client_id = auth.uid())
  )
);
CREATE POLICY "Users can insert messages in their conversations" ON public.messages FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.conversations 
    WHERE conversations.id = messages.conversation_id 
    AND (conversations.worker_id = auth.uid() OR conversations.client_id = auth.uid())
  )
);

-- Create policies for bookings
CREATE POLICY "Users can view their bookings" ON public.bookings FOR SELECT USING (worker_id = auth.uid() OR client_id = auth.uid());
CREATE POLICY "Users can create bookings" ON public.bookings FOR INSERT WITH CHECK (client_id = auth.uid());
CREATE POLICY "Users can update their bookings" ON public.bookings FOR UPDATE USING (worker_id = auth.uid() OR client_id = auth.uid());

-- Create policies for user_locations
CREATE POLICY "Users can view their own location" ON public.user_locations FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert their own location" ON public.user_locations FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update their own location" ON public.user_locations FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Anyone can view locations" ON public.user_locations FOR SELECT USING (true);

-- Enable real-time for messages table
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
