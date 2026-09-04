import { SettingsSidebar } from "@/components/blocks/settings-sidebar";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0 p-8 h-full">
      <aside className="lg:w-1/5">
        <SettingsSidebar />
      </aside>
      <div className="flex-1 lg:max-w-3xl">{children}</div>
    </div>
  );
}
