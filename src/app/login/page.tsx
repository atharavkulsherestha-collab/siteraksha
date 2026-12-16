import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F7F4] px-4 py-12">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-8 text-center text-sm text-[#52525B]">
            Loading sign-in form...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
