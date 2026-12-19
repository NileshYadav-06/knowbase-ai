import { PageHeader } from "@/components/layout/PageHeader";
import { ProfileDetails } from "@/components/settings/ProfileDetails";

export const metadata = { title: "Settings" };

// Phase 9 adds editing, AI settings, password change and account deletion.
export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <ProfileDetails />
    </>
  );
}
