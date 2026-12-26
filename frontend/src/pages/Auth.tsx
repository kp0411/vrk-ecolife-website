import { Link } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import { Logo } from "@/components/site/Header";
import { FloatingLeaves } from "@/components/site/ui";
import { HERO_FALLBACK } from "@/lib/site";

function AuthShell({ children, testid }: { children: React.ReactNode; testid: string }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2" data-testid={testid}>
      <div className="relative hidden overflow-hidden bg-forest lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img src={HERO_FALLBACK} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(5,58,34,0.95),rgba(22,139,69,0.6))]" />
        <FloatingLeaves />
        <Link to="/" className="relative" data-testid="auth-logo-link"><Logo light /></Link>
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf">Admin Portal</p>
          <h1 className="mt-4 max-w-md font-heading text-4xl font-extrabold tracking-tight text-white">Manage products, content and enquiries.</h1>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-6 bg-sand px-4 py-12">
        <Link to="/" className="lg:hidden" data-testid="auth-logo-link-mobile"><Logo /></Link>
        {children}
        <Link to="/" className="text-sm font-medium text-brand hover:text-forest" data-testid="auth-back-home">← Back to website</Link>
      </div>
    </div>
  );
}

export function SignInPage() {
  return (
    <AuthShell testid="sign-in-page">
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
    </AuthShell>
  );
}

export function SignUpPage() {
  return (
    <AuthShell testid="sign-up-page">
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
    </AuthShell>
  );
}
