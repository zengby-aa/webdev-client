"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccountContext } from "./AccountContext";

export default function AccountNavigation() {
  const { currentUser } = useAccountContext();
  const pathname = usePathname() ?? "";
  return (
    <div id="wd-account-navigation">
      {/* existing Signin / Signup / Profile links */}
      {currentUser && currentUser.role === "ADMIN" && (
        <>
          <Link
            href="/account/users"
            className={pathname.endsWith("users") ? "font-semibold text-black" : "text-red-600"}
          >
            Users
          </Link>
          <br />
        </>
      )}
    </div>
  );
}