"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { FaceRegister } from "@/components/FaceRegister";

export default function RegisterPage() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [faceEmbedding, setFaceEmbedding] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setMessage("⚠️ Las contraseñas no coinciden");
      setMessageType("error");
      return;
    }

    if (!faceEmbedding) {
      setMessage("⚠️ Debes capturar tu rostro antes de continuar");
      setMessageType("error");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombreUsuario, email, password, faceEmbedding }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Usuario registrado con éxito. Redirigiendo...");
        setMessageType("success");
        // Keeping setTimeout as in your original logic, but be aware this can cause 
        // a "sale error" warning if the component unmounts quickly.
        setTimeout(() => router.push("/login"), 2000); 
      } else {
        setMessage(data.error || "❌ Error en el registro");
        setMessageType("error");
      }
    } catch {
      setMessage("❌ Error al conectar con el servidor");
      setMessageType("error");
    }
  };

  return (
    // CAMBIO VISUAL: Fondo gris claro y centrado minimalista
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <motion.div
        // CAMBIO VISUAL: Contenedor más pequeño, sombra sutil, bordes redondeados.
        className="bg-white rounded-xl shadow-lg w-full max-w-sm md:max-w-md overflow-hidden"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-full p-8 flex flex-col space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800">
              Crear cuenta
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Completa tus datos y registra tu rostro.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Input Nombre de usuario */}
            <input
              type="text"
              placeholder="Nombre de usuario"
              value={nombreUsuario}
              onChange={(e) => setNombreUsuario(e.target.value)}
              // ESTILO MINIMALISTA AMARILLO
              className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition"
              required
            />

            {/* Input Correo electrónico */}
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              // ESTILO MINIMALISTA AMARILLO
              className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition"
              required
            />

            {/* Input Contraseña */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                // ESTILO MINIMALISTA AMARILLO
                className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg pr-10 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                // Icono de color gris oscuro
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Input Confirmar contraseña */}
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirmar contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                // ESTILO MINIMALISTA AMARILLO
                className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg pr-10 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                // Icono de color gris oscuro
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* 📸 Sección de Captura Facial (MOVIDA Y ESTILIZADA) */}
            <div className="flex flex-col items-center justify-center space-y-3 pt-4 border-t border-gray-100">
              <h2 className="text-base font-medium text-gray-700">Captura tu rostro</h2>
              <div className="bg-gray-100 rounded-lg p-2 border border-gray-200">
                <FaceRegister onCapture={setFaceEmbedding} />
              </div>
              <p className={`text-xs text-center px-2 ${faceEmbedding ? "text-green-600 font-medium" : "text-gray-500"}`}>
                {faceEmbedding
                  ? "✅ Rostro capturado. ¡Listo para registrarte!"
                  : "Asegúrate de estar bien iluminado y frente a la cámara."}
              </p>
            </div>

            {/* 💡 Botón principal */}
            <motion.button
              type="submit"
              disabled={!faceEmbedding}
              whileHover={faceEmbedding ? { scale: 1.02 } : {}}
              whileTap={faceEmbedding ? { scale: 0.98 } : {}}
              // ESTILO AMARILLO SÓLIDO Y CONDICIONAL
              className={`w-full py-3 rounded-lg font-semibold shadow-md transition ${
                faceEmbedding
                  ? "bg-yellow-500 hover:bg-yellow-600 text-gray-900 cursor-pointer"
                  : "bg-gray-400 text-white cursor-not-allowed"
              }`}
            >
              Crear cuenta
            </motion.button>

            {message && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`text-center font-medium mt-2 text-sm ${
                  messageType === "success"
                    ? "text-green-600"
                    : messageType === "error"
                    ? "text-red-600"
                    : "text-gray-600"
                }`}
              >
                {message}
              </motion.p>
            )}

            {/* 🔹 Enlace para login */}
            <p className="text-center text-gray-500 text-sm mt-6 pt-3 border-t border-gray-100">
              ¿Ya tienes cuenta?{" "}
              <Link
                href="/login"
                // ENLACE AMARILLO
                className="text-yellow-600 hover:underline hover:text-yellow-700 transition"
              >
                Inicia sesión
              </Link>
            </p>
          </form>
        </div>
      </motion.div>
    </main>
  );
}