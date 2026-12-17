import { SignIn } from "@clerk/nextjs";
import { notFound } from "next/navigation";
import { AuthPage } from "@/components/shop/auth-page";
import { clerkEnabled } from "@/lib/auth/config";

export default function SignInPage() {
  if (!clerkEnabled) notFound();

  return (
    <AuthPage>
      <SignIn
        path="/sign-in"
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/account"
      />
    </AuthPage>
  );
}
