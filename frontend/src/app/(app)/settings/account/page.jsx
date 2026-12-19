import { DeleteAccount } from "@/components/settings/DeleteAccount";
import { PasswordForm } from "@/components/settings/PasswordForm";

export const metadata = { title: "Password and account" };

export default function AccountPage() {
  return (
    <>
      <PasswordForm />
      <DeleteAccount />
    </>
  );
}
