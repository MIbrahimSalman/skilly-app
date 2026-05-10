import { RouterProvider } from "react-router";
import { router } from "./routes";
import { Toaster } from "./components/ui/Toaster";
import { ThemeProvider } from "./contexts/ThemeContext";

// Updated: 2026-05-02 17:56:00 - All changes applied!
export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
