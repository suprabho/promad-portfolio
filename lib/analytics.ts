import { getFirebaseAnalytics } from "./firebase"

type AnalyticsEventParams = {
  [key: string]: any
}

export const sendAnalyticsEvent = (
  eventName: string,
  eventParams?: AnalyticsEventParams
) => {
  void getFirebaseAnalytics().then(async (analytics) => {
    if (!analytics) return
    const { logEvent } = await import("firebase/analytics")
    logEvent(analytics, eventName, eventParams)
  })
}
