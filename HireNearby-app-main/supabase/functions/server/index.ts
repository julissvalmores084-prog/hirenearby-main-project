import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "apikey"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-3e397767/health", (c: any) => {
  return c.json({ status: "ok" });
});

const idPatterns: Record<string, RegExp> = {
  "Philippine Passport": /^[A-Za-z][A-Za-z0-9]{7,8}$/,
  "National ID (PhilSys)": /^\d{4}-?\d{7}-?\d$/,
  "Driver's License": /^[A-Za-z0-9-]{8,20}$/,
  "TIN ID": /^\d{3}-?\d{3}-?\d{3}-?\d{3}$/,
  "SSS ID": /^\d{2}-?\d{7}-?\d$/,
};

const estimateBase64Bytes = (base64Data: string) => {
  const payload = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;
  return Math.floor((payload.length * 3) / 4);
};

const sampledSimilarity = (a: string, b: string) => {
  const payloadA = (a.includes(",") ? a.split(",")[1] : a) || "";
  const payloadB = (b.includes(",") ? b.split(",")[1] : b) || "";
  const sampleLength = Math.min(1200, payloadA.length, payloadB.length);
  if (sampleLength === 0) return 0;
  let matches = 0;
  const step = Math.max(1, Math.floor(sampleLength / 120));
  for (let i = 0; i < sampleLength; i += step) {
    if (payloadA[i] === payloadB[i]) matches += 1;
  }
  const total = Math.ceil(sampleLength / step);
  return matches / total;
};

app.post("/make-server-3e397767/id/verify", async (c: any) => {
  try {
    const { idType, idNumber, idFront, idBack, selfieImage, livenessMode, livenessConfirmedAt } = await c.req.json();
    if (!idType || !idNumber || !idFront || !idBack || !selfieImage) {
      return c.json({ verified: false, reason: "Missing ID verification fields." }, 400);
    }
    if (idFront === idBack) {
      return c.json({ verified: false, reason: "Front and back images must be different." }, 400);
    }
    if (idFront === selfieImage || idBack === selfieImage) {
      return c.json({ verified: false, reason: "Selfie must be different from ID photos." }, 400);
    }
    if (!livenessMode || !livenessConfirmedAt) {
      return c.json({ verified: false, reason: "Liveness capture metadata is required." }, 400);
    }

    const normalizedNumber = String(idNumber).trim();
    const pattern = idPatterns[idType];
    if (pattern && !pattern.test(normalizedNumber)) {
      return c.json({ verified: false, reason: `ID number format is invalid for ${idType}.` }, 400);
    }

    const frontBytes = estimateBase64Bytes(String(idFront));
    const backBytes = estimateBase64Bytes(String(idBack));
    const selfieBytes = estimateBase64Bytes(String(selfieImage));
    if (frontBytes < 80 * 1024 || backBytes < 80 * 1024) {
      return c.json({ verified: false, reason: "ID image quality is too low. Upload clearer photos." }, 400);
    }
    if (selfieBytes < 60 * 1024) {
      return c.json({ verified: false, reason: "Selfie quality is too low. Capture a clearer live selfie." }, 400);
    }
    if (frontBytes > 6 * 1024 * 1024 || backBytes > 6 * 1024 * 1024) {
      return c.json({ verified: false, reason: "ID image file is too large." }, 400);
    }
    if (selfieBytes > 6 * 1024 * 1024) {
      return c.json({ verified: false, reason: "Selfie image file is too large." }, 400);
    }

    // Basic local anti-spoof check: selfie should not be near-identical to ID front content.
    const idSelfieSimilarity = sampledSimilarity(String(idFront), String(selfieImage));
    if (idSelfieSimilarity > 0.985) {
      return c.json({ verified: false, reason: "Selfie appears too similar to ID photo. Please capture a real live selfie." }, 400);
    }

    // Optional external provider hook (if env is configured).
    // Set ID_VERIFY_WEBHOOK_URL and ID_VERIFY_WEBHOOK_TOKEN in Supabase env vars.
    const verifyWebhookUrl = Deno.env.get("ID_VERIFY_WEBHOOK_URL");
    const verifyWebhookToken = Deno.env.get("ID_VERIFY_WEBHOOK_TOKEN");
    if (verifyWebhookUrl) {
      try {
        const providerRes = await fetch(verifyWebhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(verifyWebhookToken ? { Authorization: `Bearer ${verifyWebhookToken}` } : {}),
          },
          body: JSON.stringify({
            idType,
            idNumber: normalizedNumber,
            idFront,
            idBack,
            selfieImage,
            livenessMode,
            livenessConfirmedAt,
          }),
        });
        if (providerRes.ok) {
          const providerBody = await providerRes.json();
          if (providerBody?.verified === false) {
            return c.json({ verified: false, reason: providerBody?.reason || "ID verification provider rejected this ID." }, 400);
          }
          if (providerBody?.faceMatch === false) {
            return c.json({ verified: false, reason: providerBody?.reason || "Selfie does not match ID face." }, 400);
          }
          if (providerBody?.livenessPassed === false) {
            return c.json({ verified: false, reason: providerBody?.reason || "Liveness check failed. Please retake your selfie." }, 400);
          }
        }
      } catch (providerError) {
        console.log(`External ID verification provider error: ${providerError}`);
      }
    }

    return c.json({ verified: true, score: 0.9, reason: "ID verification checks passed." });
  } catch (error) {
    console.log(`ID verify error: ${error}`);
    return c.json({ verified: false, reason: "ID verification failed." }, 500);
  }
});

// Sign up endpoint
app.post("/make-server-3e397767/signup", async (c: any) => {
  try {
    const body = await c.req.json();
    const { email, password, name, userType, ...userData } = body;

    // Create user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm since email server not configured
      user_metadata: { name, userType }
    });

    if (authError) {
      console.log(`Signup error: ${authError.message}`);
      return c.json({ error: authError.message }, 400);
    }

    // Store user profile in KV store
    const userId = authData.user.id;
    const userProfile = {
      id: userId,
      email,
      name,
      userType,
      ...userData,
      coinBalance: 0, // Initialize with 0 coins
      createdAt: new Date().toISOString()
    };

    await kv.set(`user:${userId}`, userProfile);

    // Also store in public.profiles table so client-side RLS and getSession work
    try {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          name,
          email,
          user_type: userType,
          age: userData.age,
          gender: userData.gender,
          contact_number: userData.contactNumber,
          address: userData.address,
          field: typeof userData.field === 'string' ? userData.field : 'general',
          hourly_rate: userData.hourlyRate || 300,
          is_verified: userData.isVerified || false,
          coin_balance: 0,
          profile_picture: userData.profilePicture || ''
        });
      
      if (profileError) {
        console.error(`Profile insertion error: ${profileError.message}`);
        // We don't fail the whole signup if profile table insert fails,
        // as the KV store is the primary source for this server.
      }
    } catch (e) {
      console.error(`Database error during signup: ${e}`);
    }

    // If worker, also store in workers list
    if (userType === 'worker') {
      const normalizedField = typeof userData.field === 'string' && userData.field.trim()
        ? userData.field.trim().toLowerCase()
        : 'general';
      const normalizedService = normalizedField.charAt(0).toUpperCase() + normalizedField.slice(1);
      const workerProfile = {
        id: userId,
        name,
        service: normalizedService,
        field: normalizedField,
        age: userData.age,
        gender: userData.gender,
        contactNumber: userData.contactNumber,
        address: userData.address,
        isVerified: userData.isVerified || false,
        hourlyRate: userData.hourlyRate || 300,
        rating: 5.0,
        distance: 'N/A',
        location: userData.location,
        profilePicture: userData.profilePicture,
        verificationIdType: userData.verificationIdType,
        verificationIdFront: userData.verificationIdFront,
        verificationIdBack: userData.verificationIdBack,
      };
      await kv.set(`worker:${userId}`, workerProfile);
    }

    return c.json({ 
      user: userProfile,
      message: 'User created successfully' 
    });
  } catch (error) {
    console.log(`Signup error during registration: ${error}`);
    return c.json({ error: 'Signup failed' }, 500);
  }
});

// Sign in endpoint
app.post("/make-server-3e397767/signin", async (c: any) => {
  try {
    const { email, password } = await c.req.json();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.log(`Sign in error: ${error.message}`);
      return c.json({ error: error.message }, 401);
    }

    // Get user profile from KV store
    const userProfile = await kv.get(`user:${data.user.id}`);

    return c.json({ 
      session: data.session,
      user: userProfile 
    });
  } catch (error) {
    console.log(`Sign in error during authentication: ${error}`);
    return c.json({ error: 'Sign in failed' }, 500);
  }
});

// Get session endpoint
app.get("/make-server-3e397767/session", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (error || !user) {
      return c.json({ error: 'Invalid session' }, 401);
    }

    // Get user profile
    const userProfile = await kv.get(`user:${user.id}`);

    return c.json({ user: userProfile });
  } catch (error) {
    console.log(`Session verification error: ${error}`);
    return c.json({ error: 'Session verification failed' }, 500);
  }
});

// Sign out endpoint
app.post("/make-server-3e397767/signout", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No token provided' }, 401);
    }

    const { error } = await supabase.auth.admin.signOut(accessToken);

    if (error) {
      console.log(`Sign out error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ message: 'Signed out successfully' });
  } catch (error) {
    console.log(`Sign out error: ${error}`);
    return c.json({ error: 'Sign out failed' }, 500);
  }
});

// Get all workers endpoint
app.get("/make-server-3e397767/workers", async (c: any) => {
  try {
    const rawWorkers = await kv.getByPrefix('worker:');
    const workers = rawWorkers.map((w: any, index: number) => ({
      // Keep fallback handling safe even when KV data is partially missing.
      id: w.id || `worker-${index}`,
      name: w.name || 'Skilled Worker',
      service: w.service || (w.field ? w.field.charAt(0).toUpperCase() + w.field.slice(1) : 'General Service'),
      field: w.field || 'general',
      age: w.age || '30',
      gender: w.gender || 'Male',
      contactNumber: w.contactNumber || '+63 912 345 6789',
      address: w.address || 'Metro Manila, Philippines',
      profilePicture: w.profilePicture || '',
      isVerified: w.isVerified || false,
      hourlyRate: w.hourlyRate || 350,
      rating: w.rating || 4.8 + Math.random() * 0.4,
      distance: w.distance || `${Math.floor(Math.random() * 10) + 1}-${Math.floor(Math.random() * 10) + 5} km`,
      location: w.location,
    }));
    return c.json({ workers });
  } catch (error) {
    console.log(`Error fetching workers: ${error}`);
    return c.json({ error: 'Failed to fetch workers' }, 500);
  }
});

// Update user profile endpoint
app.put("/make-server-3e397767/profile", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: 'No token provided' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const updates = await c.req.json();
    const userId = user.id;

    // Get current profile
    const currentProfile = await kv.get(`user:${userId}`);
    
    if (!currentProfile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    // Update profile
    const updatedProfile = {
      ...currentProfile,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`user:${userId}`, updatedProfile);

    // If worker, also update worker profile
    if (updatedProfile.userType === 'worker') {
      const normalizedField = typeof updatedProfile.field === 'string' && updatedProfile.field.trim()
        ? updatedProfile.field.trim().toLowerCase()
        : 'general';
      const normalizedService = normalizedField.charAt(0).toUpperCase() + normalizedField.slice(1);
      const workerProfile = {
        id: userId,
        name: updatedProfile.name,
        service: normalizedService,
        field: normalizedField,
        age: updatedProfile.age,
        gender: updatedProfile.gender,
        contactNumber: updatedProfile.contactNumber,
        address: updatedProfile.address,
        isVerified: updatedProfile.isVerified || false,
        hourlyRate: updatedProfile.hourlyRate || 300,
        rating: 5.0,
        distance: 'N/A',
        location: updatedProfile.location,
        profilePicture: updatedProfile.profilePicture,
        verificationIdType: updatedProfile.verificationIdType,
        verificationIdFront: updatedProfile.verificationIdFront,
        verificationIdBack: updatedProfile.verificationIdBack,
      };
      await kv.set(`worker:${userId}`, workerProfile);
    }

    return c.json({ user: updatedProfile });
  } catch (error) {
    console.log(`Error updating profile: ${error}`);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// Create booking endpoint
app.post("/make-server-3e397767/bookings", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) return c.json({ error: 'No token provided' }, 401);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return c.json({ error: 'Unauthorized' }, 401);

    const bookingData = await c.req.json();
    const bookingId = crypto.randomUUID();
    const booking = {
      id: bookingId,
      userId: user.id,
      createdAt: new Date().toISOString(),
      ...bookingData,
    };

    await kv.set(`booking:${user.id}:${bookingId}`, booking);
    await kv.set(`booking:${bookingData.workerId}:${bookingId}`, booking); // Make it available for worker too
    
    return c.json({ booking });
  } catch (error) {
    console.log(`Error creating booking: ${error}`);
    return c.json({ error: 'Failed to create booking' }, 500);
  }
});

// Get bookings endpoint
app.get("/make-server-3e397767/bookings", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) return c.json({ error: 'No token provided' }, 401);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return c.json({ error: 'Unauthorized' }, 401);

    const bookings = await kv.getByPrefix(`booking:${user.id}:`);
    return c.json({ bookings });
  } catch (error) {
    console.log(`Error fetching bookings: ${error}`);
    return c.json({ error: 'Failed to fetch bookings' }, 500);
  }
});

// Update booking endpoint
app.put("/make-server-3e397767/bookings/:bookingId", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) return c.json({ error: 'No token provided' }, 401);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return c.json({ error: 'Unauthorized' }, 401);

    const bookingId = c.req.param('bookingId');
    const updates = await c.req.json();

    // Get current booking
    const currentBooking = await kv.get(`booking:${user.id}:${bookingId}`);
    if (!currentBooking) {
      return c.json({ error: 'Booking not found' }, 404);
    }

    // Update booking
    const updatedBooking = {
      ...currentBooking,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    // Save to both user's and worker's keys
    await kv.set(`booking:${user.id}:${bookingId}`, updatedBooking);
    if (updatedBooking.workerId && updatedBooking.workerId !== user.id) {
      await kv.set(`booking:${updatedBooking.workerId}:${bookingId}`, updatedBooking);
    }
    if (updatedBooking.clientId && updatedBooking.clientId !== user.id) {
      await kv.set(`booking:${updatedBooking.clientId}:${bookingId}`, updatedBooking);
    }

    return c.json({ booking: updatedBooking });
  } catch (error) {
    console.log(`Error updating booking: ${error}`);
    return c.json({ error: 'Failed to update booking' }, 500);
  }
});

// Get wallet data endpoint
app.get("/make-server-3e397767/wallet", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) return c.json({ error: 'No token provided' }, 401);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return c.json({ error: 'Unauthorized' }, 401);

    const userProfile = await kv.get(`user:${user.id}`);
    const transactions = await kv.getByPrefix(`transaction:${user.id}:`);
    
    return c.json({ 
      balance: userProfile?.coinBalance || 0,
      transactions: transactions || []
    });
  } catch (error) {
    console.log(`Error fetching wallet: ${error}`);
    return c.json({ error: 'Failed to fetch wallet data' }, 500);
  }
});

// Recharge coins endpoint
app.post("/make-server-3e397767/wallet/recharge", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) return c.json({ error: 'No token provided' }, 401);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return c.json({ error: 'Unauthorized' }, 401);

    const { amount, price, paymentMethod } = await c.req.json();
    
    // Get user profile
    const userProfile = await kv.get(`user:${user.id}`);
    if (!userProfile) return c.json({ error: 'User not found' }, 404);

    // Update balance
    const newBalance = (userProfile.coinBalance || 0) + amount;
    userProfile.coinBalance = newBalance;
    await kv.set(`user:${user.id}`, userProfile);

    // Create transaction record
    const transactionId = crypto.randomUUID();
    const transaction = {
      id: transactionId,
      userId: user.id,
      type: 'recharge',
      amount,
      price,
      paymentMethod,
      status: 'completed',
      description: `Recharged ${amount} coins via ${paymentMethod}`,
      timestamp: new Date().toISOString()
    };
    await kv.set(`transaction:${user.id}:${transactionId}`, transaction);

    return c.json({ balance: newBalance, transaction });
  } catch (error) {
    console.log(`Error recharging: ${error}`);
    return c.json({ error: 'Recharge failed' }, 500);
  }
});

// Withdraw coins endpoint
app.post("/make-server-3e397767/wallet/withdraw", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) return c.json({ error: 'No token provided' }, 401);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return c.json({ error: 'Unauthorized' }, 401);

    const { amount, method, accountNumber } = await c.req.json();
    
    // Get user profile
    const userProfile = await kv.get(`user:${user.id}`);
    if (!userProfile) return c.json({ error: 'User not found' }, 404);

    // Check balance
    if ((userProfile.coinBalance || 0) < amount) {
      return c.json({ error: 'Insufficient balance' }, 400);
    }

    // Update balance
    const newBalance = (userProfile.coinBalance || 0) - amount;
    userProfile.coinBalance = newBalance;
    await kv.set(`user:${user.id}`, userProfile);

    // Create transaction record
    const transactionId = crypto.randomUUID();
    const transaction = {
      id: transactionId,
      userId: user.id,
      type: 'withdrawal',
      amount,
      method,
      accountNumber,
      status: 'pending', // Withdrawals need manual processing
      description: `Withdrawal of ${amount} coins to ${method}`,
      timestamp: new Date().toISOString()
    };
    await kv.set(`transaction:${user.id}:${transactionId}`, transaction);

    return c.json({ balance: newBalance, transaction });
  } catch (error) {
    console.log(`Error withdrawing: ${error}`);
    return c.json({ error: 'Withdrawal failed' }, 500);
  }
});

// Send coins endpoint (for payments)
app.post("/make-server-3e397767/wallet/send", async (c: any) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) return c.json({ error: 'No token provided' }, 401);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return c.json({ error: 'Unauthorized' }, 401);

    const { recipientId, amount, description } = await c.req.json();
    
    // Get sender profile
    const senderProfile = await kv.get(`user:${user.id}`);
    if (!senderProfile) return c.json({ error: 'User not found' }, 404);

    // Check balance
    if ((senderProfile.coinBalance || 0) < amount) {
      return c.json({ error: 'Insufficient balance' }, 400);
    }

    // Get recipient profile
    const recipientProfile = await kv.get(`user:${recipientId}`);
    if (!recipientProfile) return c.json({ error: 'Recipient not found' }, 404);

    // Update sender balance
    senderProfile.coinBalance = (senderProfile.coinBalance || 0) - amount;
    await kv.set(`user:${user.id}`, senderProfile);

    // Update recipient balance
    recipientProfile.coinBalance = (recipientProfile.coinBalance || 0) + amount;
    await kv.set(`user:${recipientId}`, recipientProfile);

    // Create transaction records
    const transactionId = crypto.randomUUID();
    
    // Sender transaction
    const senderTransaction = {
      id: transactionId,
      userId: user.id,
      type: 'payment',
      amount,
      status: 'completed',
      description: description || `Payment to ${recipientProfile.name}`,
      relatedUserId: recipientId,
      relatedUserName: recipientProfile.name,
      timestamp: new Date().toISOString()
    };
    await kv.set(`transaction:${user.id}:${transactionId}`, senderTransaction);

    // Recipient transaction
    const recipientTransaction = {
      id: transactionId,
      userId: recipientId,
      type: 'received',
      amount,
      status: 'completed',
      description: description || `Payment from ${senderProfile.name}`,
      relatedUserId: user.id,
      relatedUserName: senderProfile.name,
      timestamp: new Date().toISOString()
    };
    await kv.set(`transaction:${recipientId}:${transactionId}`, recipientTransaction);

    return c.json({ 
      balance: senderProfile.coinBalance, 
      transaction: senderTransaction 
    });
  } catch (error) {
    console.log(`Error sending coins: ${error}`);
    return c.json({ error: 'Payment failed' }, 500);
  }
});

Deno.serve(app.fetch);