/** Presentation-only check: never grants consent or bypasses access controls. */
export function arLankforhandsvisning(userAgent: string): boolean {
  return /\b(?:facebookexternalhit|facebot|meta-externalagent|meta-externalfetcher|linkedinbot|twitterbot|slackbot|discordbot|telegrambot|whatsapp|skypeuripreview|applebot)\b/i.test(userAgent);
}