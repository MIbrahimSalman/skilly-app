import { Outlet } from "react-router";

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">Skilly</h1>
          <p className="text-gray-600">Exchange skills, grow together</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
