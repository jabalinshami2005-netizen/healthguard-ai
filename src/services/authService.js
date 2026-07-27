// Authentication service abstraction supporting real Firebase and Local Storage fallback
import { initialWorkers } from "./sampleData";

class AuthService {
  constructor() {
    this.listeners = [];
    this.currentUser = null;
    this.firebaseAuth = null;
    this.init();
  }

  // Check if Firebase keys are provided in settings or env
  init() {
    const savedConfig = localStorage.getItem("healthguard_firebase_config");
    const envConfig = import.meta.env.VITE_FIREBASE_API_KEY ? {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    } : null;

    const config = savedConfig ? JSON.parse(savedConfig) : envConfig;

    if (config && config.apiKey) {
      this.isRealFirebase = true;
      // Dynamic import to avoid errors if firebase npm package isn't loaded yet
      Promise.all([import("firebase/app"), import("firebase/auth")])
        .then(([{ initializeApp, getApps, getApp }, { getAuth, onAuthStateChanged }]) => {
          // Firebase app should be initialized by dbService or here
          const app = getApps().length === 0 ? initializeApp(config) : getApp();
          this.firebaseAuth = getAuth(app);
          onAuthStateChanged(this.firebaseAuth, async (user) => {
            if (user) {
              // Retrieve role from firestore
              const { getFirestore, doc, getDoc } = await import("firebase/firestore");
              const db = getFirestore(app);
              const userDoc = await getDoc(doc(db, "users", user.uid));
              const userData = userDoc.exists() ? userDoc.data() : { role: "Health Worker", name: user.displayName || user.email };
              
              this.currentUser = {
                uid: user.uid,
                id: user.uid,
                email: user.email,
                name: userData.name || user.displayName || "User",
                role: userData.role || "Health Worker"
              };
            } else {
              this.currentUser = null;
            }
            this.notifyListeners();
          });
        })
        .catch((err) => {
          console.warn("Failed to initialize Firebase Auth, using local storage mode:", err);
          this.isRealFirebase = false;
          this.setupMockAuth();
        });
    } else {
      this.isRealFirebase = false;
      this.setupMockAuth();
    }
  }

  setupMockAuth() {
    // Populate mock users if not present in localStorage
    const savedUsers = localStorage.getItem("healthguard_mock_users");
    if (!savedUsers) {
      const mockUsers = initialWorkers.map(w => ({
        ...w,
        password: "password" // simple password for all mock accounts
      }));
      localStorage.setItem("healthguard_mock_users", JSON.stringify(mockUsers));
    }

    // Restore session if exists
    const sessionUser = localStorage.getItem("healthguard_current_user");
    if (sessionUser) {
      this.currentUser = JSON.parse(sessionUser);
    }
    this.notifyListeners();
  }

  onAuthStateChanged(callback) {
    this.listeners.push(callback);
    // Initial trigger
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notifyListeners() {
    this.listeners.forEach(callback => callback(this.currentUser));
  }

  async login(email, password) {
    if (this.isRealFirebase && this.firebaseAuth) {
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      const userCredential = await signInWithEmailAndPassword(this.firebaseAuth, email, password);
      // Listener will handle user fetch and state update
      return userCredential.user;
    } else {
      // Mock login
      const mockUsers = JSON.parse(localStorage.getItem("healthguard_mock_users") || "[]");
      const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        throw new Error("User not found in demo database.");
      }
      if (user.password !== password) {
        throw new Error("Invalid password.");
      }
      
      this.currentUser = {
        id: user.id,
        uid: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        assignedVillages: user.assignedVillages || []
      };
      
      localStorage.setItem("healthguard_current_user", JSON.stringify(this.currentUser));
      this.notifyListeners();
      return this.currentUser;
    }
  }

  async signup(email, password, name, role) {
    if (this.isRealFirebase && this.firebaseAuth) {
      const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
      const { getFirestore, doc, setDoc } = await import("firebase/firestore");
      
      const userCredential = await createUserWithEmailAndPassword(this.firebaseAuth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      
      // Store role in Firestore
      const db = getFirestore();
      await setDoc(doc(db, "users", userCredential.user.uid), {
        id: userCredential.user.uid,
        name,
        email,
        role,
        assignedVillages: role === "Health Worker" ? ["Kovilpatti"] : [],
        createdAt: new Date().toISOString()
      });

      this.currentUser = {
        uid: userCredential.user.uid,
        id: userCredential.user.uid,
        email,
        name,
        role,
        assignedVillages: role === "Health Worker" ? ["Kovilpatti"] : []
      };
      this.notifyListeners();
      return userCredential.user;
    } else {
      // Mock signup
      const mockUsers = JSON.parse(localStorage.getItem("healthguard_mock_users") || "[]");
      if (mockUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("Email already registered.");
      }

      const newUser = {
        id: `user-${Date.now()}`,
        email,
        password,
        name,
        role,
        assignedVillages: role === "Health Worker" ? ["Kovilpatti"] : []
      };

      mockUsers.push(newUser);
      localStorage.setItem("healthguard_mock_users", JSON.stringify(mockUsers));

      // Auto login after signup
      this.currentUser = {
        id: newUser.id,
        uid: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        assignedVillages: newUser.assignedVillages
      };
      localStorage.setItem("healthguard_current_user", JSON.stringify(this.currentUser));
      this.notifyListeners();
      return this.currentUser;
    }
  }

  async logout() {
    if (this.isRealFirebase && this.firebaseAuth) {
      const { signOut } = await import("firebase/auth");
      await signOut(this.firebaseAuth);
      this.currentUser = null;
      this.notifyListeners();
    } else {
      this.currentUser = null;
      localStorage.removeItem("healthguard_current_user");
      this.notifyListeners();
    }
  }

  // Force re-initialization (e.g. after user updates config keys)
  reinitialize() {
    this.init();
  }
}

export const authService = new AuthService();
