export default function Loading({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-8 h-8 border-4 border-app-orange border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-app-text-light">{text}</p>
    </div>
  );
}
