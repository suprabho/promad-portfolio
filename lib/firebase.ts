import type { Analytics } from "firebase/analytics"

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
}

// Only Firebase Analytics is used on the site (Auth, Firestore and Storage
// were initialized but never read), so only firebase/app and
// firebase/analytics are loaded, and only once startAnalytics() is called
// after the page has loaded. Events logged before that wait for it.
let resolveStart: () => void = () => {}
const started = new Promise<void>((resolve) => {
  resolveStart = resolve
})

let analyticsPromise: Promise<Analytics | null> | null = null

export function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined") return Promise.resolve(null)
  analyticsPromise ??= started
    .then(async () => {
      const [{ initializeApp, getApps }, { getAnalytics, isSupported }] =
        await Promise.all([import("firebase/app"), import("firebase/analytics")])
      if (!(await isSupported())) return null
      const app = getApps()[0] ?? initializeApp(firebaseConfig)
      return getAnalytics(app)
    })
    .catch(() => null)
  return analyticsPromise
}

export function startAnalytics() {
  resolveStart()
  void getFirebaseAnalytics()
}
