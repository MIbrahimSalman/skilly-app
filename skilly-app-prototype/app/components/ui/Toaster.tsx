import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      expand={true}
      richColors
      closeButton
      toastOptions={{
        duration: 4000,
        style: {
          fontSize: "14px",
        },
      }}
    />
  );
}
