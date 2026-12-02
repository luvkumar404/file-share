import { Toaster } from "react-hot-toast";
import { CheckCircle2, Info, XCircle } from "lucide-react";

export default function Toast() {
  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        duration: 4000,
        className: "app-toast",
        ariaProps: { role: "status", "aria-live": "polite" },
        icon: <Info className="accent" size={21} />,
        success: { icon: <CheckCircle2 className="toast-success" size={21} /> },
        error: { icon: <XCircle className="toast-error" size={21} /> },
      }}
    />
  );
}
