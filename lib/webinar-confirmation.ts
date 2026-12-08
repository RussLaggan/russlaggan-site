export type WebinarConfirmation = {
  webinar: string;
  tag: string;
  email: string;
  firstName: string;
};

/**
 * Hook for a confirmation email after a registration is accepted.
 * Russ has not chosen a provider. Do not add the Resend package, and do not
 * send mail from here, until he decides. The success page already tells the
 * person to watch their email.
 */
export async function sendWebinarConfirmation(_registration: WebinarConfirmation): Promise<void> {
  return;
}
