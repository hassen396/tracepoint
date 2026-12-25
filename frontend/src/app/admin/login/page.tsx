import { PageIntro } from "@/components/page-intro";
import { LoginForm } from "./login-form";

export default function AdminLogin() {
  return (
    <section className="owner-login-card">
      <PageIntro title="Owner sign-in">Sign in to review and manage Tracepoint activity.</PageIntro>
      <LoginForm />
    </section>
  );
}
