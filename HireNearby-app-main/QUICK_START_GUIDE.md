# HireNearby - Quick Start Guide

## 🚀 Getting Started

Welcome to HireNearby! This guide will help you get started with the app.

## 📱 First Time Setup

### There are no workers initially!
The app starts with an empty database. Workers are added when users register as workers.

## 👤 User Types

### 1. **Client** (Service Seeker)
- Browse and search for workers
- View worker profiles with verification badges
- Book and hire workers
- Chat with workers
- Make payments

### 2. **Worker** (Service Provider)
- Set your hourly rate (₱280-₱550/hr)
- Complete 3-step verification
- Get listed in the marketplace
- Receive booking requests
- Get paid for your services

## 🔐 Registration

### Register as a Worker:
1. Open the app and click **"Sign Up as Worker"**
2. **Step 1: Basic Information**
   - Full Name
   - Age & Gender
   - Contact Number
   - Email & Password
   - Field of Expertise (Electrician, Plumber, Tutor, Carpenter, etc.)
   - Hourly Rate (in PHP)
3. **Step 2: Location Tracking**
   - Enable location services
   - Or manually enter your location
4. **Step 3: ID Verification**
   - Select ID type (Driver's License, Passport, National ID, etc.)
   - Enter ID number
   - Upload front and back of ID
5. Click **"Complete Registration"**
6. You're automatically logged in and your profile is live!

### Register as a Client:
1. Open the app and click **"Sign Up as Client"**
2. Fill in:
   - Full Name
   - Age & Gender
   - Contact Number
   - Address
   - Email & Password
3. Click **"Register"**
4. You're automatically logged in!

## 🎯 How to Browse Workers

1. **Search by Category:**
   - Tap on a category card (Electrician, Plumber, Tutor, Carpenter)
   - View all workers in that category

2. **Search by Name or Service:**
   - Use the search bar at the top
   - Type worker name or service type
   - Results update in real-time

3. **View Worker Profile:**
   - Tap on any worker card
   - See their full profile:
     - Hourly rate
     - Verification status (✓ badge)
     - Rating
     - Distance from you
     - Contact information

## 💼 How to Hire a Worker

1. Browse workers and select one
2. Click **"Hire Now"** or **"Message"**
3. Chat with the worker
4. Set date and time for service
5. Confirm hours needed
6. Review total amount (hours × hourly rate)
7. Choose payment method:
   - GCash
   - PayMaya
   - Bank Transfer
   - Cash
8. Confirm booking!

## 👔 For Workers

### After Registration:
- Your profile is immediately visible to all clients
- Clients can see your:
  - Name and verification badge
  - Service type
  - Hourly rate
  - Rating (starts at 5.0)
  - Location distance

### Updating Your Profile:
1. Tap profile icon in top right
2. Click **"Edit Profile"**
3. Update any information
4. Click **"Save"**
5. Changes are immediately reflected in the worker list

### Key Features:
- ✅ Verification badge visible on your profile
- ✅ Hourly rate displayed prominently
- ✅ Location-based distance shown to clients
- ✅ Professional profile with all your details

## 🎨 Theme Support

Switch between Light and Dark mode:
1. Go to your profile
2. Click **"Settings"**
3. Toggle **"Dark Mode"**
4. Theme changes instantly app-wide!

## 🔄 Session Management

- **Auto Login:** If you close the app, you'll be automatically logged back in
- **Logout:** Click profile → Logout to sign out
- **Multiple Devices:** Can log in from multiple devices with same account

## 💡 Tips for Success

### For Workers:
- ✅ Complete ID verification to get the verified badge
- ✅ Set competitive hourly rates (₱280-₱550 range)
- ✅ Enable location tracking for better visibility
- ✅ Keep your profile updated
- ✅ Upload a profile picture for better trust

### For Clients:
- ✅ Look for verified workers (blue checkmark)
- ✅ Check hourly rates before booking
- ✅ Use the chat feature to discuss details
- ✅ Be clear about hours needed for accurate pricing

## 🆘 Troubleshooting

### Can't see any workers?
- The database starts empty
- Workers appear only after users register as workers
- Try registering a worker account to test!

### Login not working?
- Check email and password are correct
- Email is case-sensitive
- Make sure you completed registration

### Profile updates not saving?
- Check internet connection
- Make sure you're logged in
- Try logging out and back in

## 📞 Support

For issues or questions:
- Check the console for detailed error messages
- Review `/IMPLEMENTATION_NOTES.md` for technical details
- See `/CHANGES_SUMMARY.md` for complete feature list

## 🎓 Example Test Flow

### Test the Complete Flow:

1. **Register First Worker:**
   - Sign up as "Juan Dela Cruz"
   - Field: Electrician
   - Rate: ₱400/hr
   - Complete all 3 steps

2. **Register Second Worker:**
   - Sign up as "Maria Santos"
   - Field: Plumber
   - Rate: ₱350/hr
   - Complete all 3 steps

3. **Register Client:**
   - Sign up as "Pedro Client"
   - Fill basic info

4. **Browse as Client:**
   - Search for "Electrician"
   - See Juan's profile
   - Click "Hire Now"
   - Complete booking

5. **Update Worker Profile:**
   - Logout
   - Login as Juan
   - Go to profile
   - Update hourly rate to ₱450
   - Logout and login as client
   - Verify rate is updated

## 🎉 You're Ready!

Start using HireNearby to connect skilled workers with clients in the Philippines!

**Remember:** All data is stored securely in Supabase database and persists across sessions.
