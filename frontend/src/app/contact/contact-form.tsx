"use client";

import { useActionState, useRef, useState } from "react";
import { sendContact, type ContactResult } from "./actions";

const emptyFields = { name: "", email: "", message: "" };
const initialResult: ContactResult = { status: "idle", message: "" };

export function ContactForm() {
  const [fields, setFields] = useState(emptyFields);
  const submission = useRef<{ fields: string; id: string } | null>(null);
  const [result, action, pending] = useActionState(async (_previous: ContactResult, form: FormData) => {
    const key = JSON.stringify([form.get("name"), form.get("email"), form.get("message")]);
    if (submission.current?.fields !== key) {
      submission.current = { fields: key, id: crypto.randomUUID() };
    }

    const response = await sendContact(form, submission.current.id).catch((): ContactResult => ({
      status: "error",
      message: "I couldn’t confirm that your message was saved. Try again or contact me by email.",
    }));

    if (response.status === "sent") {
      submission.current = null;
      setFields(emptyFields);
    }
    return response;
  }, initialResult);

  return (
    <section className="contact-form" aria-labelledby="send-message">
      <h2 id="send-message">Send a message</h2>
      <p>Your email address and message details are saved for private review.</p>
      <form action={action} aria-busy={pending}>
        <fieldset disabled={pending}>
          <div className="contact-field">
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name" name="name" autoComplete="name" required maxLength={100} value={fields.name}
              onChange={(event) => setFields({ ...fields, name: event.target.value })}
            />
          </div>
          <div className="contact-field">
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} value={fields.email}
              onChange={(event) => setFields({ ...fields, email: event.target.value })}
            />
          </div>
          <div className="contact-field">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message" name="message" rows={5} required maxLength={3000} value={fields.message}
              onChange={(event) => setFields({ ...fields, message: event.target.value })}
            />
          </div>
          <button className="button button-primary" type="submit">
            {pending ? "Sending…" : "Send message"}
          </button>
        </fieldset>
      </form>
      <p className="contact-result" data-result={result.status} role="status">{result.message}</p>
    </section>
  );
}
