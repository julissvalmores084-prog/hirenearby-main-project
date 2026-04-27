import React, { useState, useEffect } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import SplashScreen from "./components/SplashScreen";
import AuthScreen from "./components/AuthScreen";
import RegistrationScreen from "./components/RegistrationScreen";
import HomeScreen from "./components/HomeScreen";
import WorkerListScreen from "./components/WorkerListScreen";
import WorkerProfileScreen from "./components/WorkerProfileScreen";
import ChatBookingScreen from "./components/ChatBookingScreen";
import BookingConfirmationScreen from "./components/BookingConfirmationScreen";
import UserProfileScreen from "./components/UserProfileScreen";
import WalletScreen from "./components/WalletScreen";
import MessagesScreen from "./components/MessagesScreen";
import MessengerChatHeads from "./components/MessengerChatHeads";
import WorkerChatScreen from "./components/WorkerChatScreen";
import { api, type User, type Conversation, type Message, type Worker } from "./api/client";
import { Toaster } from "./components/ui/sonner";

function GlobalErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense fallback={<div className="flex items-center justify-center p-12">Loading...</div>}>
      {children}
    </React.Suspense>
  );
}

class RootErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('ROOT ERROR:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-900 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Something went wrong</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The app encountered an unexpected error. Please try refreshing.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Refresh App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export type UserType = "client" | "worker";

export interface Booking {
  id?: string;
  booking_id?: string;
  workerId: string;
  workerName?: string;
  clientId?: string;
  clientName?: string;
  date: string;
  time: string;
  service?: string;
  messages: Message[];
  totalAmount?: number;
  hours?: number;
  isPaid?: boolean;
  paymentMethod?: string;
  coinsAmount?: number;
  status?: 'pending' | 'accepted' | 'confirmed' | 'declined' | 'completed';
  unread?: boolean;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: "PHP";
  method: string;
  status: "pending" | "completed" | "failed";
  timestamp: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: "recharge" | "payment" | "withdrawal" | "received";
  amount: number; // In coins
  status: "pending" | "completed" | "failed";
  paymentMethod?: string;
  description: string;
  timestamp: Date;
  relatedUserId?: string; // For payments, the other party
  relatedUserName?: string;
}

type Screen =
  | "splash"
  | "auth"
  | "register"
  | "home"
  | "workerList"
  | "workerProfile"
  | "chatBooking"
  | "bookingConfirmation"
  | "userProfile"
  | "wallet"
  | "messages"
  | "workerChat";

function App() {
  const [currentScreen, setCurrentScreen] =
    useState<Screen>("splash");
  const [currentUser, setCurrentUser] = useState<User | null>(
    null,
  );
  const [registrationType, setRegistrationType] =
    useState<UserType>("client");
  const [selectedCategory, setSelectedCategory] =
    useState<string>("");
  const [selectedWorker, setSelectedWorker] =
    useState<Worker | null>(null);
  const [currentBooking, setCurrentBooking] =
    useState<Booking | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);

  // Load conversations after login
  useEffect(() => {
    if (!currentUser?.id) return;

    const fetchConvs = async () => {
      try {
        const convs = currentUser.userType === 'worker' 
          ? await api.getWorkerConversations(currentUser.id)
          : await api.getClientConversations(currentUser.id);
        setConversations(convs);
      } catch (e) {
        console.error("Failed to load global conversations:", e);
      }
    };

    fetchConvs();
    const interval = setInterval(fetchConvs, 10000); // Poll every 10s for notifications
    return () => clearInterval(interval);
  }, [currentUser]);

  // Load user from session on mount
  useEffect(() => {
    const loadSession = async () => {
      try {
        const user = await api.getSession();
        if (user) {
          setCurrentUser(user);
          setCurrentScreen("home");
        }
      } catch (error) {
        console.error("Error loading session:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadSession();
  }, []);

  // Auto-navigate from splash screen after 2 seconds
  useEffect(() => {
    if (currentScreen === "splash") {
      const timer = setTimeout(() => {
        if (!isLoading) {
          if (currentUser) {
            setCurrentScreen("home");
          } else {
            setCurrentScreen("auth");
          }
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen, currentUser, isLoading]);

  useEffect(() => {
    const protectedScreens: Screen[] = [
      "home",
      "workerList",
      "workerProfile",
      "chatBooking",
      "bookingConfirmation",
      "userProfile",
      "wallet",
      "messages",
      "workerChat",
    ];
    if (!isLoading && !currentUser && protectedScreens.includes(currentScreen)) {
      setCurrentScreen("auth");
    }
  }, [currentUser, currentScreen, isLoading]);

  useEffect(() => {
    if (!currentUser || currentUser.id.startsWith("demo-")) return;
    if (!("geolocation" in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        api.upsertUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.error("Location watch error:", error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [currentUser?.id]);

  useEffect(() => {
    if (!currentUser || currentUser.id.startsWith("demo-")) return;
    const interval = window.setInterval(() => {
      api.touchLastSeen();
    }, 30000);
    return () => window.clearInterval(interval);
  }, [currentUser?.id]);

  const handleLogin = async (
    email: string,
    password: string,
  ) => {
    // Hidden demo bypass for quick testing
    if (email.includes("demo@") || email.includes("test@")) {
      const isWorker = email.includes("worker");
      handleDemoLogin(isWorker ? "worker" : "client");
      return;
    }

    try {
      const { user } = await api.signin(email, password);
      setCurrentUser(user as User);
      setCurrentScreen("home");
    } catch (error: any) {
      alert(
        "Invalid login credentials. Please check your email and password, or use the Demo buttons to test.",
      );
    }
  };

const handleRegister = async (userData: any) => {
    try {
      const result = await api.signup(userData);
      const user = result.user;
      setCurrentUser(user);
      setCurrentScreen("home");
    } catch (error: any) {
      console.error(error);
      alert(error?.message || 'Registration failed');
    }
  };

  const handleLogout = async () => {
    // For demo users, skip API call
    if (currentUser?.id.startsWith('demo-')) {
      setCurrentUser(null);
      setCurrentScreen('auth');
      return;
    }

    try {
      await api.signout();
      setCurrentUser(null);
      setCurrentScreen('auth');
    } catch (error: any) {
      console.error('Logout error:', error);
      // Still logout locally even if server request fails
      setCurrentUser(null);
      setCurrentScreen('auth');
    }
  };

  const handleUpdateProfile = async (updatedUser: User) => {
    if (updatedUser.id.startsWith("demo-")) {
      setCurrentUser(updatedUser);
      return;
    }

    try {
      const user = await api.updateProfile(updatedUser);
      setCurrentUser(user);
    } catch (error: any) {
      console.error("Profile update error:", error);
      alert(error.message || "Failed to update profile");
    }
  };

  const handleDemoLogin = (type: UserType) => {
    const demoUser: User = {
      id: `demo-${type}-123`,
      name: type === "worker" ? "Juan Worker" : "Maria Client",
      email: `demo@${type}.com`,
      password: "demo",
      age: "30",
      gender: "Any",
      contactNumber: "09123456789",
      address: "Manila, Philippines",
      userType: type,
      profilePicture: "",
      isVerified: true,
      coinBalance: type === "worker" ? 1200 : 500, // Workers start with earnings, clients with some coins
    };
    setCurrentUser(demoUser);
    setCurrentScreen("home");
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "splash":
        return <SplashScreen />;

      case "auth":
        return (
          <AuthScreen
            onLogin={handleLogin}
            onDemoLogin={handleDemoLogin}
            onNavigateToSignUp={(type) => {
              setRegistrationType(type);
              setCurrentScreen("register");
            }}
          />
        );

      case "register":
        return (
          <RegistrationScreen
            userType={registrationType}
            onRegister={handleRegister}
            onBack={() => setCurrentScreen("auth")}
          />
        );

      case "home":
        return (
          <HomeScreen
            currentUser={currentUser}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            totalUnread={conversations.reduce((acc, c) => acc + (c.unread_count || 0), 0)}
            onCategorySelect={(category) => {
              setSelectedCategory(category);
              setCurrentScreen("workerList");
            }}
            onNavigateToProfile={() =>
              setCurrentScreen("userProfile")
            }
            conversations={conversations}
            onNavigateToWallet={() =>
              setCurrentScreen("wallet")
            }
            onNavigateToMessages={() => setCurrentScreen("messages")}
            onSearch={() => {
              setSelectedCategory("");
              setCurrentScreen("workerList");
            }}
            onOpenChat={(booking: Conversation & { date?: string; time?: string; messages?: any[] }) => {
              if (currentUser?.userType === "worker") {
                const fakeWorker: Worker = {
                  id: booking.client_id || '',
                  name: booking.client_name || "Client",
                  service: "Client",
                  distance: "0 km",
                  rating: 5,
                  field: "Client",
                  age: currentUser.age,
                  gender: currentUser.gender,
                  contactNumber: currentUser.contactNumber,
                  address: currentUser.address,
                  hourlyRate: currentUser.hourlyRate || 500,
                };

                // Keep existing booking details but add the correct structure
                setCurrentBooking({
                  ...booking,
                  workerId: currentUser.id,
                  date: booking.date || "Today",
                  time: booking.time || "2:00 PM",
                  messages:
                    booking.messages?.map(
                      (m: any, idx: number) => ({
                        id: m.id || String(idx),
                        conversation_id: 'temp-local',
                        sender_id: m.sender_id || m.senderId || "",
                        sender_name: m.sender_name || 'User',
                        message: m.text || m.content || m.message || "",
                        created_at: m.created_at || new Date().toISOString(),
                      }),
                    ) || [],
                });
                setSelectedConversationId(booking.id || null);
                setSelectedWorker(fakeWorker);
                setCurrentScreen("chatBooking");
              } else {
                // For clients, also use chatBooking for consistency
                api.getWorkerById(booking.worker_id).then(targetWorker => {
                  setCurrentBooking({
                    ...booking,
                    id: booking.id,
                    workerId: booking.worker_id,
                    clientId: currentUser.id,
                    workerName: booking.worker_name || targetWorker?.name || "Worker",
                    clientName: currentUser.name,
                    date: booking.date || "",
                    time: booking.time || "",
                    service: booking.service || targetWorker?.service || "Professional",
                    status: booking.status || 'pending',
                  } as any);
                  setSelectedWorker(targetWorker);
                  setSelectedConversationId(booking.id || null);
                  setCurrentScreen("chatBooking");
                });
              }
            }}
          />
        );

      case "workerList":
        return (
          <WorkerListScreen
            category={selectedCategory}
            searchQuery={searchQuery}
            currentUserId={currentUser?.id}
            onSelectWorker={(worker) => {
              setSelectedWorker(worker);
              setCurrentScreen("workerProfile");
            }}
            onBack={() => setCurrentScreen("home")}
          />
        );

      case "workerProfile":
        return selectedWorker ? (
          <WorkerProfileScreen
            worker={selectedWorker}
            onHireNow={async () => {
              if (!currentUser) {
                setCurrentScreen("auth");
                return;
              }

              const initialBooking: Booking = {
                workerId: selectedWorker!.id,
                workerName: selectedWorker!.name,
                clientId: currentUser!.id,
                clientName: currentUser!.name,
                date: "",
                time: "",
                service: selectedWorker!.service,
                status: 'pending',
                messages: [],
              };

              // Ensure conversation exists for real-time chat
              if (!currentUser!.id.startsWith("demo-")) {
                try {
                  const conv = await api.getOrCreateConversation(
                    selectedWorker!.id,
                    currentUser!.id,
                    currentUser!.name,
                    selectedWorker!.name
                  );
                  initialBooking.id = conv.id; // Use conversation ID as booking ID for chat pairing
                  
                  const savedBooking = await api.createBooking(initialBooking);
                  // Ensure we use the conversation ID for the chat
                  setCurrentBooking({ ...savedBooking, id: conv.id });
                  setSelectedConversationId(conv.id);
                } catch (error) {
                  console.error("Failed to initialize booking/conversation:", error);
                  setCurrentBooking(initialBooking);
                }
              } else {
                setCurrentBooking(initialBooking);
              }

              setCurrentScreen("chatBooking");
            }}
            onMessage={async () => {
              if (!currentUser) {
                setCurrentScreen("auth");
                return;
              }

              const initialBooking: Booking = {
                workerId: selectedWorker!.id,
                workerName: selectedWorker!.name,
                clientId: currentUser!.id,
                clientName: currentUser!.name,
                date: "",
                time: "",
                service: selectedWorker!.service,
                status: 'pending',
                messages: [],
              };

              if (!currentUser!.id.startsWith("demo-")) {
                try {
                  const conv = await api.getOrCreateConversation(
                    selectedWorker!.id,
                    currentUser!.id,
                    currentUser!.name,
                    selectedWorker!.name
                  );
                  initialBooking.id = conv.id;
                  
                  const savedBooking = await api.createBooking(initialBooking);
                  setCurrentBooking({ ...savedBooking, id: conv.id });
                  setSelectedConversationId(conv.id);
                } catch (error) {
                  console.error("Failed to initialize booking/conversation:", error);
                  setCurrentBooking(initialBooking);
                }
              } else {
                setCurrentBooking(initialBooking);
              }

              setCurrentScreen("chatBooking");
            }}
            onBack={() => setCurrentScreen("workerList")}
          />
        ) : null;

      case "chatBooking":
        return currentBooking ? (
          <ChatBookingScreen
            worker={selectedWorker!}
            currentUser={currentUser!}
            booking={currentBooking}
            onUpdateBooking={(updatedBooking) => {
              setCurrentBooking(updatedBooking);
            }}
            onConfirmBooking={async () => {
              if (currentUser!.id.startsWith("demo-")) {
                // For demo users, update the local coin balance
                if (currentBooking?.totalAmount && currentUser) {
                  const updatedUser = {
                    ...currentUser,
                    coinBalance: (currentUser.coinBalance || 0) - (currentBooking.totalAmount || 0)
                  };
                  setCurrentUser(updatedUser);
                }
                setCurrentScreen("bookingConfirmation");
                return;
              }

              try {
                // Save booking to API
                await api.createBooking({
                  ...currentBooking!,
                  confirmed_at: new Date().toISOString(),
                });
                
                // Reload user session to get updated balance
                const updatedUser = await api.getSession();
                if (updatedUser) {
                  setCurrentUser(updatedUser);
                }
                
                setCurrentScreen("bookingConfirmation");
              } catch (error) {
                console.error("Failed to save booking:", error);
                alert(
                  "Failed to save booking. Please try again.",
                );
              }
            }}
            onBack={() => {
              if (currentUser?.userType === "worker") {
                setCurrentScreen("home");
              } else {
                // For clients, go back to messages list not worker profile
                setCurrentScreen("messages");
              }
            }}
          />
        ) : null;

      case "bookingConfirmation":
        return (
          <BookingConfirmationScreen
            worker={selectedWorker!}
            booking={currentBooking!}
            onBackToHome={() => {
              setCurrentScreen("home");
              setSelectedWorker(null);
              setCurrentBooking(null);
            }}
          />
        );

      case "userProfile":
        return (
          <UserProfileScreen
            user={currentUser!}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
            onBack={() => setCurrentScreen("home")}
          />
        );
      
      case "wallet":
        return (
          <WalletScreen
            user={currentUser!}
            onBack={() => setCurrentScreen("home")}
            onBalanceUpdate={(newBalance) => {
              setCurrentUser((prev: User | null) => prev ? { ...prev, coinBalance: newBalance } : null);
            }}
          />
        );
      
      case "messages":
        return (
          <MessagesScreen
            currentUser={currentUser!}
            conversations={conversations}
            onBack={() => setCurrentScreen("home")}
            onOpenChat={async (conversation: Conversation) => {
              api.markMessagesRead(conversation.id, currentUser.id);
              
              let targetWorker: Worker | null = null;
              
              if (currentUser.userType === 'worker') {
                targetWorker = {
                  id: conversation.client_id,
                  name: conversation.client_name,
                  service: 'Client',
                  distance: '0 km',
                  rating: 5,
                  reviews: 0,
                  hourlyRate: 0,
                  image: '',
                  description: ''
                } as any;
              } else {
                // If it's a client opening, fetch the full worker profile
                try {
                  targetWorker = await api.getWorkerById(conversation.worker_id);
                } catch (e) {
                  console.error("Failed to fetch worker profile:", e);
                }
              }

              if (targetWorker) {
                try {
                  const fullBooking = await api.getBookingByConversationId(conversation.id);
                  if (fullBooking) {
                    // Map DB fields to currentBooking object format
                    setCurrentBooking({
                      id: conversation.id,
                      workerId: fullBooking.worker_id,
                      workerName: fullBooking.worker_name,
                      clientId: fullBooking.client_id,
                      clientName: fullBooking.client_name,
                      date: fullBooking.date,
                      time: fullBooking.time,
                      service: fullBooking.service,
                      status: fullBooking.status,
                      totalAmount: fullBooking.total_amount,
                      hours: fullBooking.hours,
                      isPaid: fullBooking.is_paid,
                      paymentMethod: fullBooking.payment_method
                    });
                  } else {
                    // Fallback to minimal booking if not found
                    setCurrentBooking({
                      id: conversation.id,
                      workerId: conversation.worker_id,
                      workerName: conversation.worker_name,
                      clientId: conversation.client_id,
                      clientName: conversation.client_name,
                      status: 'pending',
                      service: conversation.service || 'Request',
                      date: '',
                      time: ''
                    } as any);
                  }
                  
                  setSelectedWorker(targetWorker);
                  setCurrentScreen("chatBooking");
                } catch (error) {
                  console.error("Error preparing booking screen:", error);
                  // Just show the chat if booking fetch fails
                  setCurrentConversation(conversation);
                  setSelectedConversationId(conversation.id);
                  setCurrentScreen("workerChat");
                }
              } else {
                // Fallback to pure chat if no worker profile found
                setCurrentConversation(conversation);
                setSelectedConversationId(conversation.id);
                setCurrentScreen("workerChat");
              }
            }}
          />
        );

      case "workerChat":
        return currentConversation ? (
          <WorkerChatScreen
            currentUser={currentUser!}
            conversation={currentConversation}
            onBack={() => {
              setCurrentConversation(null);
              setCurrentScreen("messages");
            }}
          />
        ) : (
          <div>Loading chat...</div>
        );
      
      default:
        return <SplashScreen />;
    }
  };

  return (
    <RootErrorBoundary>
      <ThemeProvider>
        <div className="min-h-screen bg-transparent">
          {renderScreen()}
          <Toaster position="top-center" expand={true} richColors />
          {currentUser && (
            <MessengerChatHeads currentUser={currentUser} />
          )}
        </div>
      </ThemeProvider>
    </RootErrorBoundary>
  );
}
export default App;