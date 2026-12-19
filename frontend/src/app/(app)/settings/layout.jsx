import { PageHeader } from "@/components/layout/PageHeader";
import { SettingsTabs } from "@/components/settings/SettingsTabs";

// The title and tabs that both settings pages share
export default function SettingsLayout({ children }) {
  return (
    <>
      <PageHeader title="Settings" />
      <SettingsTabs />
      <div className="space-y-12">{children}</div>
    </>
  );
}
