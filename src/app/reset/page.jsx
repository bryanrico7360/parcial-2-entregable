"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { Suspense } from "react";

function ResetPageContent() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const handleReset = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("❌ Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage("✅ Contraseña actualizada correctamente");
        setTimeout(() => router.push("/login"), 1500);
      } else {
        setError(data.error || "Error al cambiar la contraseña");
      }
    } catch (err) {
      setError("❌ Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-sm md:max-w-md overflow-hidden"
      >
        <form
          onSubmit={handleReset}
          className="p-8 flex flex-col space-y-6"
        >
          <div className="text-center space-y-1">
            <Lock size={32} className="text-yellow-500 mx-auto" />
            <h1 className="text-2xl font-bold text-gray-800">Restablecer Contraseña</h1>
            <p className="text-gray-500 text-sm">Ingresa y confirma tu nueva contraseña.</p>
          </div>

          {(message || error) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-lg text-sm font-medium transition ${
                message ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              }`}
            >
              {message || error}
            </motion.div>
          )}

          {/* Nueva contraseña */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Nueva contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading || message}
              className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg pr-12 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition disabled:bg-gray-50 disabled:cursor-not-allowed"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-black cursor-pointer"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Confirmar contraseña */}
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Confirmar contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading || message}
              className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg pr-12 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition disabled:bg-gray-50 disabled:cursor-not-allowed"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-black cursor-pointer"
            >
              {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <motion.button
            type="submit"
            disabled={loading || message}
            whileHover={!loading && !message ? { scale: 1.02 } : {}}
            whileTap={!loading && !message ? { scale: 0.98 } : {}}
            className={`w-full py-3 rounded-lg font-semibold shadow-md transition flex items-center justify-center ${
              loading || message
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-yellow-500 hover:bg-yellow-600 text-gray-900 cursor-pointer"
            }`}
          >
            {loading ? "Actualizando..." : message ? "Actualizada" : "Cambiar contraseña"}
          </motion.button>

          <p className="text-center text-gray-500 text-sm pt-3 border-t border-gray-100">
            ¿Recordaste tu contraseña?{' '}
            <a
              href="/login"
              className="text-yellow-600 hover:text-yellow-700 hover:underline font-medium"
            >
              Volver a iniciar sesión
            </a>
          </p>
        </form>
      </motion.div>
    </main>
  );
}

export default function ResetPage() {
  return (
    <Suspense fallback={<div className="text-center p-6">Cargando...</div>}>
      <ResetPageContent />
    </Suspense>
  );
}