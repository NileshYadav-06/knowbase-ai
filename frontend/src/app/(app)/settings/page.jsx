import { AiChoice } from "@/components/settings/AiChoice";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { SystemStatus } from "@/components/settings/SystemStatus";
import { ThemeChoice } from "@/components/settings/ThemeChoice";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <ProfileForm />
      <ThemeChoice />
      <AiChoice />
      <SystemStatus title="Is the AI working?" path="/settings/ai/status" />
    </>
  );
}
