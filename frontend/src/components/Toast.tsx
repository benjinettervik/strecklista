import { useEffect } from "react";

interface Props {
  message: string;
  onClose: () => void;
  variant?: "success" | "error";
}

export default function Toast({ message, onClose, variant = "success" }: Props) {
  useEffect(() => {
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [message, onClose]);

  const color =
    variant === "success"
      ? "bg-bg-elev border-accent/40 text-text"
      : "bg-bg-elev border-bad/60 text-text";

  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 pointer-events-none">
      <div
        className={`pointer-events-auto animate-fade-in-up border ${color} shadow-card rounded-xl px-5 py-3 text-sm font-medium`}
      >
        {message}
      </div>
    </div>
  );
}
