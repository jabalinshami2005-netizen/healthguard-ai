// Database service abstraction supporting real Firestore and Local Storage fallback
import * as sampleData from "./sampleData";

class DbService {
  constructor() {
    this.db = null;
    this.isRealFirebase = false;
    this.initPromise = null;
    this.init();
  }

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

    // Always seed local storage first as a robust fallback
    this.seedLocalStorage();

    if (config && config.apiKey) {
      this.isRealFirebase = true;
      this.initPromise = Promise.all([import("firebase/app"), import("firebase/firestore")])
        .then(([{ initializeApp, getApps, getApp }, { getFirestore }]) => {
          const app = getApps().length === 0 ? initializeApp(config) : getApp();
          this.db = getFirestore(app);
          console.log("Firebase Firestore initialized successfully.");
        })
        .catch((err) => {
          console.warn("Failed to initialize Firebase Firestore, using local storage mode:", err);
          this.isRealFirebase = false;
        });
    } else {
      this.isRealFirebase = false;
      this.initPromise = Promise.resolve();
    }
  }

  // Populate mock data into local storage if not present
  seedLocalStorage(force = false) {
    const collections = ["villages", "patients", "tasks", "reports", "followups", "alerts", "users"];
    
    collections.forEach((col) => {
      const key = `healthguard_db_${col}`;
      if (force || !localStorage.getItem(key)) {
        let initialData = [];
        if (col === "villages") initialData = sampleData.initialVillages;
        else if (col === "patients") initialData = sampleData.initialPatients;
        else if (col === "tasks") initialData = sampleData.initialTasks;
        else if (col === "reports") initialData = sampleData.initialReports;
        else if (col === "followups") initialData = sampleData.initialFollowups;
        else if (col === "alerts") initialData = sampleData.initialAlerts;
        else if (col === "users") initialData = sampleData.initialWorkers;

        localStorage.setItem(key, JSON.stringify(initialData));
      }
    });
  }

  // Generic Get Collection
  async getCollection(collectionName) {
    await this.initPromise;
    if (this.isRealFirebase && this.db) {
      try {
        const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
        const q = collectionName === "reports" || collectionName === "alerts" 
          ? query(collection(this.db, collectionName), orderBy("date", "desc"))
          : collection(this.db, collectionName);
        
        const querySnapshot = await getDocs(q);
        const docs = [];
        querySnapshot.forEach((doc) => {
          docs.push({ id: doc.id, ...doc.data() });
        });

        // Auto-seed Firestore if empty
        if (docs.length === 0) {
          let seedData = [];
          if (collectionName === "villages") seedData = sampleData.initialVillages;
          else if (collectionName === "patients") seedData = sampleData.initialPatients;
          else if (collectionName === "tasks") seedData = sampleData.initialTasks;
          else if (collectionName === "reports") seedData = sampleData.initialReports;
          else if (collectionName === "followups") seedData = sampleData.initialFollowups;
          else if (collectionName === "alerts") seedData = sampleData.initialAlerts;
          else if (collectionName === "users") seedData = sampleData.initialWorkers;

          if (seedData.length > 0) {
            console.log(`Auto-seeding Firestore collection: ${collectionName}`);
            const { doc: fdoc, setDoc } = await import("firebase/firestore");
            const colRef = collection(this.db, collectionName);
            for (const item of seedData) {
              await setDoc(fdoc(colRef, item.id), item);
              docs.push(item);
            }
          }
        }
        
        return docs;
      } catch (err) {
        console.error(`Firebase error fetching collection ${collectionName}:`, err);
        // Fallback to local storage on error
        return this.getLocalCollection(collectionName);
      }
    } else {
      return this.getLocalCollection(collectionName);
    }
  }

  getLocalCollection(collectionName) {
    const key = `healthguard_db_${collectionName}`;
    const data = localStorage.getItem(key);
    const parsed = data ? JSON.parse(data) : [];
    
    // Sort logic for local fallback
    if (collectionName === "reports" || collectionName === "alerts") {
      return parsed.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    return parsed;
  }

  // Generic Add Document
  async addDoc(collectionName, data) {
    await this.initPromise;
    const docId = data.id || `${collectionName.slice(0, 3)}-${Date.now()}`;
    const docData = { ...data, id: docId, createdAt: new Date().toISOString() };

    if (this.isRealFirebase && this.db) {
      try {
        const { collection, doc, setDoc } = await import("firebase/firestore");
        await setDoc(doc(collection(this.db, collectionName), docId), docData);
        return docData;
      } catch (err) {
        console.error(`Firebase error adding doc to ${collectionName}:`, err);
        return this.addLocalDoc(collectionName, docData);
      }
    } else {
      return this.addLocalDoc(collectionName, docData);
    }
  }

  addLocalDoc(collectionName, docData) {
    const key = `healthguard_db_${collectionName}`;
    const collection = this.getLocalCollection(collectionName);
    collection.push(docData);
    localStorage.setItem(key, JSON.stringify(collection));
    return docData;
  }

  // Generic Update Document
  async updateDoc(collectionName, docId, data) {
    await this.initPromise;
    if (this.isRealFirebase && this.db) {
      try {
        const { doc, setDoc } = await import("firebase/firestore");
        const docRef = doc(this.db, collectionName, docId);
        await setDoc(docRef, data, { merge: true });
        return { id: docId, ...data };
      } catch (err) {
        console.error(`Firebase error updating doc in ${collectionName}:`, err);
        return this.updateLocalDoc(collectionName, docId, data);
      }
    } else {
      return this.updateLocalDoc(collectionName, docId, data);
    }
  }

  updateLocalDoc(collectionName, docId, data) {
    const key = `healthguard_db_${collectionName}`;
    const collection = this.getLocalCollection(collectionName);
    const index = collection.findIndex(item => item.id === docId);
    
    if (index !== -1) {
      collection[index] = { ...collection[index], ...data };
      localStorage.setItem(key, JSON.stringify(collection));
      return collection[index];
    } else {
      throw new Error(`Document with ID ${docId} not found in local ${collectionName}`);
    }
  }

  // Generic Delete Document
  async deleteDoc(collectionName, docId) {
    await this.initPromise;
    if (this.isRealFirebase && this.db) {
      try {
        const { doc, deleteDoc } = await import("firebase/firestore");
        await deleteDoc(doc(this.db, collectionName, docId));
        return docId;
      } catch (err) {
        console.error(`Firebase error deleting doc from ${collectionName}:`, err);
        return this.deleteLocalDoc(collectionName, docId);
      }
    } else {
      return this.deleteLocalDoc(collectionName, docId);
    }
  }

  deleteLocalDoc(collectionName, docId) {
    const key = `healthguard_db_${collectionName}`;
    let collection = this.getLocalCollection(collectionName);
    collection = collection.filter(item => item.id !== docId);
    localStorage.setItem(key, JSON.stringify(collection));
    return docId;
  }

  // Force seed database (useful from settings)
  resetDatabase() {
    this.seedLocalStorage(true);
    if (this.isRealFirebase) {
      console.log("Local database reset requested.");
    }
  }

  reinitialize() {
    this.init();
  }
}

export const dbService = new DbService();
