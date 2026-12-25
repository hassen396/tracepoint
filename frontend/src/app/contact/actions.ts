"use server";

import { contactApiConfig } from "@/lib/contact-api";

export type ContactResult = {
  status: "idle" | "sent" | "error";
  message: string;
};

const unavailable: ContactResult = {
  status: "error",
  message: "I couldn’t confirm that your message was saved. Try again or contact me by email.",
};

export async function sendContact(form: FormData, id: string): Promise<ContactResult> {
  const config = contactApiConfig();
  if (!config) return unavailable;

  const name = form.get("name");
  const email = form.get("email");
  const message = form.get("message");
  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
    return { status: "error", message: "Enter your name, email address, and message." };
  }

  try {
    const response = await fetch(config.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id, name, email, message }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6_000),
    });

    if (response.status === 200 || response.status === 201) {
      const result = await response.json();
      if (result?.status === "stored") {
        return { status: "sent", message: "Your message was saved for me to review." };
      }
    }
    if (response.status === 400 || response.status === 413) {
      return { status: "error", message: "Check your name, email address, and message, then try again." };
    }
    if (response.status === 429) {
      return { status: "error", message: "The form is receiving too many messages. Try again later or contact me by email." };
    }
  } catch {
    return unavailable;
  }

  return unavailable;
}
