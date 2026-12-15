import { AppNav } from "./AppNav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <AppNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-24 md:pb-10">{children}</main>
    </div>
  );
}
