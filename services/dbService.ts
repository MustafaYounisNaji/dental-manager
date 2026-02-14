
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query,
  orderBy,
  addDoc,
  writeBatch,
  getDocs,
  where
} from "firebase/firestore";
import { db } from "./firebase";
import { Patient, Appointment, Transaction, LabOrder } from "../types";

// Helper to get collection reference for a specific user
const getRef = (userId: string, collName: string) => collection(db, "users", userId, collName);

export const subscribeToCollection = <T>(
  userId: string, 
  collName: string, 
  callback: (data: T[]) => void
) => {
  const q = query(getRef(userId, collName));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    callback(items);
  });
};

export const dbService = {
  // Settings
  async saveSettings(userId: string, settings: any) {
    const ref = doc(db, "users", userId, "config", "settings");
    await setDoc(ref, settings, { merge: true });
  },
  async getSettings(userId: string) {
    const ref = doc(db, "users", userId, "config", "settings");
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
  },

  // Patients
  async addPatient(userId: string, patient: Patient) {
    const ref = doc(getRef(userId, "patients"), patient.id);
    await setDoc(ref, patient);
  },
  async updatePatient(userId: string, patient: Patient) {
    const ref = doc(getRef(userId, "patients"), patient.id);
    await updateDoc(ref, { ...patient });
  },
  async deletePatient(userId: string, patientId: string) {
    const batch = writeBatch(db);
    
    // 1. Delete the patient document
    batch.delete(doc(getRef(userId, "patients"), patientId));
    
    // 2. Find and delete associated records in other collections
    const collectionsToCleanup = ["appointments", "transactions", "labOrders"];
    
    await Promise.all(collectionsToCleanup.map(async (collName) => {
      const q = query(getRef(userId, collName), where("patientId", "==", patientId));
      const snapshot = await getDocs(q);
      snapshot.forEach((d) => {
        batch.delete(d.ref);
      });
    }));
    
    // 3. Commit the batch
    await batch.commit();
  },

  // Appointments
  async addAppointment(userId: string, app: Appointment) {
    const ref = doc(getRef(userId, "appointments"), app.id);
    await setDoc(ref, app);
  },
  async deleteAppointment(userId: string, appId: string) {
    await deleteDoc(doc(getRef(userId, "appointments"), appId));
  },

  // Transactions
  async addTransaction(userId: string, tx: Transaction) {
    const ref = doc(getRef(userId, "transactions"), tx.id);
    await setDoc(ref, tx);
  },
  async deleteTransaction(userId: string, txId: string) {
    await deleteDoc(doc(getRef(userId, "transactions"), txId));
  },

  // Lab Orders
  async addLabOrder(userId: string, order: LabOrder) {
    const ref = doc(getRef(userId, "labOrders"), order.id);
    await setDoc(ref, order);
  }
};
