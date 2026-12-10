import { track } from "@vercel/analytics"

type AnalyticsEventParams = Record<string, string | number | boolean | null>

export const sendAnalyticsEvent = (
  eventName: string,
  eventParams?: AnalyticsEventParams
) => {
  track(eventName, eventParams)
}
