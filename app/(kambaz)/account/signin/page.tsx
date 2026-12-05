"use client";

import { useRouter } from "next/navigation";
import SignInForm from "../SignInForm";

export default function Signin() {
  const router = useRouter();
  return <SignInForm onSignedIn={() => router.push("/dashboard")} />;
}
