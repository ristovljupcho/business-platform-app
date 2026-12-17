import { SignUp } from "@clerk/nextjs";
import { notFound } from "next/navigation";
import { AuthPage } from "@/components/shop/auth-page";
import { clerkEnabled } from "@/lib/auth/config";

export default function SignUpPage() {
  if (!clerkEnabled) notFound();

  return (
    <AuthPage>
      <SignUp
        path="/sign-up"
        signInUrl="/sign-in"
        fallbackRedirectUrl="/account"
      />
    </AuthPage>
  );
}
