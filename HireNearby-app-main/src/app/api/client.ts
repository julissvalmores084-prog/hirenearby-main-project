import { createClient } from '@supabase/supabase-js'

const supabaseUrl = ((import.meta as any).env?.VITE_SUPABASE_URL || '').trim()
const supabaseAnonKey = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '').trim()
const functionBase = supabaseUrl + '/functions/v1/make-server-3e397767'

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. See .env.example')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Session cache
let cachedSession = null;

supabase.auth.onAuthStateChange((event, session) => {
  console.log(`[AUTH] ${event}`, session?.user?.email || 'no user')
  cachedSession = session
})

export async function getCurrentSession() {
  if (cachedSession?.access_token && cachedSession.expires_at * 1000 > Date.now()) {
    console.log('[SESSION] Using cache')
    return cachedSession
  }
  const { data: { session } } = await supabase.auth.getSession()
  cachedSession = session
  console.log('[SESSION] Fresh:', !!session?.access_token)
  return session
}

// Types
export interface User {
  id: string
  name: string
  email: string
  password?: string
  userType: 'client' | 'worker'
  age: string
  gender: string
  contactNumber: string
  address: string
  field?: string
  hourlyRate?: number
  coinBalance?: number
  isVerified?: boolean
  profilePicture?: string
  lastSeen?: string
  verificationId?: string
  verificationIdType?: string
  verificationIdFront?: string
  verificationIdBack?: string
  location?: {
    latitude: number
    longitude: number
    address: string
  }
  paymentMethods?: string[]
  rating?: number
  totalReviews?: number
}

export interface Worker {
  id: string
  name: string
  service: string
  distance: string
  rating: number
  field: string
  age: string
  gender: string
  contactNumber: string
  address: string
  profilePicture?: string
  isVerified?: boolean
  hourlyRate: number
}

export interface Booking {
  id?: string
  booking_id?: string
  confirmed_at?: string
  workerId: string
  workerName?: string
  clientId?: string
  clientName?: string
  date: string
  time: string
  service?: string
  totalAmount?: number
  status?: 'pending' | 'accepted' | 'confirmed' | 'declined' | 'completed'
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  sender_name: string
  message: string
  image_url?: string
  created_at: string
  read?: boolean
}

export interface Conversation {
  id: string
  worker_id: string
  client_id: string
  client_name: string
  worker_name: string
  created_at: string
  updated_at: string
  last_message?: string
  unread_count?: number
  status?: 'pending' | 'accepted' | 'confirmed' | 'declined' | 'completed'
  date?: string
}

export interface WalletData {
  balance: number
  transactions: any[]
}

export interface IDVerifyPayload {
  idType: string
  idNumber: string
  idFront: string
  idBack: string
  selfieImage: string
  livenessMode: 'camera-capture' | 'upload'
  livenessConfirmedAt: string
}

async function callServer(path: string, init?: RequestInit) {
  const session = await getCurrentSession()
  console.log(`[API ${path}]`, !!session?.access_token)

  // We only use standard headers that are likely already allowed: 'Content-Type' and 'Authorization'.
  // We avoid 'apikey' as a header because it causes CORS preflight issues on your current server setup.
  const headers: any = { 
    'Content-Type': 'application/json'
  }

  // If they are signing up, we must use the Anon Key, NOT a leftover session token.
  // Leftover session tokens from past projects in localStorage cause "Invalid JWT" errors.
  const token = path === '/signup' ? supabaseAnonKey : (session?.access_token || supabaseAnonKey)
  
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  // Pass apikey in the URL instead of headers to bypass CORS 'Access-Control-Allow-Headers' checks.
  const urlWithKey = new URL(`${functionBase}${path}`)
  urlWithKey.searchParams.set('apikey', supabaseAnonKey)

  const response = await fetch(urlWithKey.toString(), {
    ...init,
    headers
  })

  if (!response.ok) {
    const text = await response.text()
    console.error(`[ERROR ${response.status}] ${path}`, text)
    throw new Error(text)
  }

  return response.json()
}

export const api = {
  async getSession() {
    console.log('[getSession]')
    const session = await getCurrentSession()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return null

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
      
    if (error) {
      console.warn("Failed to fetch profile during getSession:", error);
    }

    return {
      id: user.id,
      name: profile?.name || (user.user_metadata as any)?.name || user.email!,
      email: user.email!,
      userType: profile?.user_type || (user.user_metadata as any)?.userType || 'client',
      age: profile?.age || '',
      gender: profile?.gender || '',
      contactNumber: profile?.contact_number || '',
      address: profile?.address || '',
      isVerified: !!profile?.is_verified,
      profilePicture: profile?.profile_picture || '',
      lastSeen: profile?.last_seen,
      field: profile?.field,
      hourlyRate: profile?.hourly_rate,
      coinBalance: profile?.coin_balance
    } as User
  },

  async signin(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return { user: await api.getSession()! }
  },

  async signup(userData: any) {
    console.log('[SIGNUP]', userData.email)
    const result = await callServer('/signup', { 
      method: 'POST', 
      body: JSON.stringify(userData) 
    })
    
    // Automatically sign in the user to establish a local Supabase session!
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: userData.email,
      password: userData.password
    });
    
    if (error) {
      console.error('Auto-login after signup failed:', error.message);
    }

    // Ensure the profile is saved to public.profiles so RLS and getWorkers work correctly.
    // Edge function might fail to do this due to deployment mismatch, so we do it client-side.
    if (authData?.user) {
      const { error: upsertError } = await supabase.from('profiles').upsert({
        id: authData.user.id,
        name: userData.name,
        email: userData.email,
        user_type: userData.userType,
        age: userData.age ? Number(userData.age) : null,
        gender: userData.gender,
        contact_number: userData.contactNumber,
        address: userData.address,
        field: userData.field || 'general',
        hourly_rate: userData.hourlyRate ? Number(userData.hourlyRate) : 300,
        is_verified: userData.isVerified || false,
        coin_balance: 0,
        profile_picture: userData.profilePicture || ''
      });
      if (upsertError) console.error("Profile save error:", upsertError);
    }

    return { user: authData?.user ? await api.getSession() : result.user }
  },

  async signout() {
    await supabase.auth.signOut()
  },

  async getWorkers(): Promise<Worker[]> {
    // We pull directly from public.profiles to guarantee real-time updates for newly registered workers
    // This bypasses the edge function KV store to ensure consistency across the app.
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_type', 'worker');

    if (error) {
      console.error("Error fetching workers:", error.message);
      return [];
    }

    return (profiles || []).map((p: any) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      userType: 'worker',
      age: '',
      gender: '',
      contactNumber: p.contact_number || '',
      address: p.address || '',
      field: p.field || 'general',
      service: p.field || 'general',
      distance: '1-5km',
      rating: 5,
      hourlyRate: Number(p.hourly_rate) || 300,
      profilePicture: p.profile_picture || '',
      isVerified: p.is_verified || false,
    }));
  },

  async getBookings() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .or(`client_id.eq.${user.id},worker_id.eq.${user.id}`)

    if (error) throw error
    return data || []
  },

  async createBooking(booking: Booking) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const dbBooking = {
      booking_id: booking.id, // Unique string tracker (Conversation ID reference)
      worker_id: booking.workerId,
      worker_name: booking.workerName,
      client_id: booking.clientId || user.id,
      client_name: booking.clientName || user.user_metadata?.name || user.email || 'Client',
      date: booking.date,
      time: booking.time,
      service: booking.service,
      status: booking.status || 'pending',
      total_amount: booking.totalAmount || 0,
      hours: booking.hours || 0,
      is_paid: booking.isPaid || false,
      payment_method: booking.paymentMethod || 'cash'
    }

    const { data, error } = await supabase
      .from('bookings')
      .upsert(dbBooking, { onConflict: 'booking_id' })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateBooking(bookingId: string, updates: any) {
    const dbUpdates: any = {}
    if (updates.status !== undefined) dbUpdates.status = updates.status
    if (updates.date !== undefined) dbUpdates.date = updates.date
    if (updates.time !== undefined) dbUpdates.time = updates.time
    if (updates.totalAmount !== undefined) dbUpdates.total_amount = updates.totalAmount
    if (updates.hours !== undefined) dbUpdates.hours = updates.hours
    if (updates.isPaid !== undefined) dbUpdates.is_paid = updates.isPaid
    if (updates.paymentMethod !== undefined) dbUpdates.payment_method = updates.paymentMethod

    const { data, error } = await supabase
      .from('bookings')
      .update(dbUpdates)
      .eq('id', bookingId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async getOrCreateConversation(workerId: string, clientId: string, clientName: string, workerName: string): Promise<Conversation> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Check for existing conversation
    const { data: existing } = await supabase
      .from('conversations')
      .select('*')
      .eq('worker_id', workerId)
      .eq('client_id', user.id)
      .maybeSingle()

    if (existing) return existing as Conversation

    // Create new one
    const { data, error } = await supabase
      .from('conversations')
      .insert({
        worker_id: workerId,
        client_id: user.id, // Force exact match with auth.uid() to bypass RLS errors
        client_name: clientName,
        worker_name: workerName
      })
      .select()
      .single()

    if (error) throw error
    return data as Conversation
  },

  async touchLastSeen() {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { error } = await supabase.from('profiles').update({
        last_seen: new Date().toISOString()
      }).eq('id', user.id);
      if (error) console.warn('Failed to update last seen:', error.message);
    }
  },

  async upsertUserLocation(location: { latitude: number; longitude: number }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('user_locations').upsert({
        user_id: user.id,
        latitude: location.latitude,
        longitude: location.longitude
      })
    }
  },

  async getWalletData(): Promise<WalletData> {
    const data = await callServer('/wallet')
    return {
      balance: data.balance || 0,
      transactions: data.transactions || []
    }
  },

  async getWorkerConversations(workerId: string): Promise<Conversation[]> {
    const { data: convs } = await supabase
      .from('conversations')
      .select('*')
      .eq('worker_id', workerId)
      .order('updated_at', { ascending: false });

    if (!convs) return [];

    const enriched = await Promise.all(convs.map(async (c) => {
      const { count } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('conversation_id', c.id)
        .eq('read', false)
        .neq('sender_id', workerId);
      return { ...c, unread_count: count || 0 };
    }));

    return enriched as Conversation[];
  },

  async getClientConversations(clientId: string): Promise<Conversation[]> {
    const { data: convs } = await supabase
      .from('conversations')
      .select('*')
      .eq('client_id', clientId)
      .order('updated_at', { ascending: false });

    if (!convs) return [];

    const enriched = await Promise.all(convs.map(async (c) => {
      const { count } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('conversation_id', c.id)
        .eq('read', false)
        .neq('sender_id', clientId);
      return { ...c, unread_count: count || 0 };
    }));

    return enriched as Conversation[];
  },

  async markMessagesRead(conversationId: string, currentUserId: string) {
    const { error } = await supabase
      .from('messages')
      .update({ read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', currentUserId)
      .eq('read', false);
      
    if (error) console.warn("Could not mark messages as read:", error);
  },

  async getBookingByConversationId(convId: string) {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('booking_id', convId)
      .maybeSingle();
      
    if (error) throw error;
    return data;
  },

  async getWorkerById(id: string): Promise<Worker | null> {
    const { data: p, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !p) return null;

    return {
      id: p.id,
      name: p.name,
      email: p.email,
      userType: 'worker',
      age: '',
      gender: '',
      contactNumber: p.contact_number || '',
      address: p.address || '',
      field: p.field || 'general',
      service: p.field || 'general',
      distance: '1-5km',
      rating: 5,
      hourlyRate: Number(p.hourly_rate) || 300,
      profilePicture: p.profile_picture || '',
      isVerified: p.is_verified || false,
    } as Worker;
  },

  async getUnreadCount(conversationId: string, currentUserId: string): Promise<number> {
    const { count, error } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', currentUserId)
      .eq('read', false);
      
    if (error) return 0;
    return count || 0;
  },

  async updateProfile(user: User): Promise<User> {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) throw new Error('Not authenticated')

    const { data: profile } = await supabase
      .from('profiles')
      .update({
        name: user.name,
        age: user.age,
        gender: user.gender,
        contact_number: user.contactNumber,
        address: user.address,
        field: user.field,
        hourly_rate: user.hourlyRate,
        profile_picture: user.profilePicture,
      })
      .eq('id', authUser.id)
      .select()
      .single()

    return {
      ...user,
      ...profile
    } as User
  },

  async getConversationMessages(conversationId: string): Promise<Message[]> {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
    return data || []
  },

  async sendMessage(conversationId: string, message: string): Promise<Message> {
    if (!conversationId || conversationId === 'undefined') {
      throw new Error("Conversation ID is missing. Please REFRESH the page (F5) and select the worker again!");
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        message
      })
      .select()
      .single()

    if (error) throw error
    
    // Attempt to update the conversation preview text and timestamp.
    // If the database is missing adding the 'last_message' or 'updated_at' columns, it will silently ignore this instead of breaking chat.
    try {
      await supabase.from('conversations').update({
        last_message: message,
        updated_at: new Date().toISOString()
      }).eq('id', conversationId);
    } catch (e) {
      console.warn("Could not update conversation preview:", e);
    }

    return data as Message
  },

  async subscribeToMessages(conversationId: string, callback: (messages: Message[]) => void): Promise<() => void> {
    const channelName = `room-${conversationId}`;
    
    // Cleanup any existing channel with this name
    const existing = supabase.getChannels().find(c => c.topic === `realtime:${channelName}`);
    if (existing) supabase.removeChannel(existing);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async () => {
          const messages = await this.getConversationMessages(conversationId);
          callback(messages);
        }
      )
      .subscribe();

    // Initial fetch
    this.getConversationMessages(conversationId).then(callback);

    return () => {
      supabase.removeChannel(channel);
    };
  },

  async subscribeToTyping(conversationId: string, currentUserId: string, onUpdate: (isTyping: boolean) => void) {
    const topic = `typing-${conversationId}`;
    
    const existing = supabase.getChannels().find(c => c.topic === `realtime:${topic}`);
    if (existing) supabase.removeChannel(existing);

    const channel = supabase.channel(topic);
    
    const handleSync = () => {
      const state = channel.presenceState();
      const isOthersTyping = Object.values(state)
        .flat()
        .some((p: any) => p.user_id !== currentUserId && p.typing === true);
      onUpdate(isOthersTyping);
    };

    channel.on('presence', { event: 'sync' }, handleSync);
    channel.on('presence', { event: 'join' }, handleSync);
    channel.on('presence', { event: 'leave' }, handleSync);

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  async sendTypingEvent(conversationId: string, isTyping: boolean) {
    const channel = supabase.getChannels().find(c => c.topic === `realtime:typing:${conversationId}` || c.topic === `typing:${conversationId}`);
    if (channel) {
      if (isTyping) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await channel.track({
            user_id: user.id,
            typing: true,
          }).catch(console.warn);
        }
      } else {
        await channel.untrack().catch(console.warn);
      }
    }
  },

  async getCurrentUserLocation(): Promise<{ latitude: number; longitude: number } | null> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
      .from('user_locations')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    return data ? { latitude: data.latitude, longitude: data.longitude } : null
  },

  async getUserLastSeen(userId: string): Promise<string | null> {
    const { data } = await supabase
      .from('profiles')
      .select('last_seen')
      .eq('id', userId)
      .single()

    return data?.last_seen || null
  },

  async sendImageMessage(conversationId: string, file: File, format: string): Promise<Message> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Upload image to storage
    const fileName = `${conversationId}/${Date.now()}.${format}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('chat-images')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('chat-images')
      .getPublicUrl(fileName)

    // Insert message with image URL
    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        message: '',
        image_url: publicUrl
      })
      .select()
      .single()

    if (error) throw error
    return data as Message
  },

  async rechargeCoins(data: { amount: number; paymentMethod: string }): Promise<{ balance: number }> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const result = await callServer('/wallet/recharge', {
      method: 'POST',
      body: JSON.stringify(data)
    })

    return result
  },

  async withdrawCoins(data: { amount: number; paymentMethod: string }): Promise<{ balance: number }> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const result = await callServer('/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify(data)
    })

    return result
  },

  async verifyIdentity(data: IDVerifyPayload): Promise<{ success: boolean; message?: string }> {
    const result = await callServer('/verify-identity', {
      method: 'POST',
      body: JSON.stringify(data)
    })

    return result
  },

  async uploadProfilePicture(userId: string, file: File, format: string): Promise<string> {
    const fileName = `profiles/${userId}.${format}`
    const { data, error } = await supabase.storage
      .from('profile-pictures')
      .upload(fileName, file, { upsert: true })

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('profile-pictures')
      .getPublicUrl(fileName)

    // Update user profile with new picture URL
    await supabase
      .from('profiles')
      .update({ profile_picture: publicUrl })
      .eq('id', userId)

    return publicUrl
  },

  async getProfilePicture(userId: string): Promise<string | null> {
    const { data } = await supabase
      .from('profiles')
      .select('profile_picture')
      .eq('id', userId)
      .single();
    return data?.profile_picture || null;
  }
}

// Cleanup duplicate
async function getUserName(id: string) {
  const { data } = await supabase.from('profiles').select('name').eq('id', id).single()
  return data?.name || 'User'
}

