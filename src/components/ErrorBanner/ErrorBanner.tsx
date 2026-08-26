import { Icon } from "@/components/Icon";

type ErrorBannerProps = {
  message: string;
};

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      <Icon name="error" className="text-lg" />
      {message}
    </div>
  );
}
