export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="h-9 w-9 rounded-full border-[3px] border-beige-warm border-t-forest animate-spin" />
      <p className="text-sm text-charcoal-muted">{label}</p>
    </div>
  );
}
