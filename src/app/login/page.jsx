"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaceLogin } from "@/components/FaceLogin";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();


      console.log("🧩 Datos del login:", data);

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("nombreUsuario", data.nombreUsuario || email);
        router.push("/menu");
      } else {
        setMessage(data.error || "❌ Error en el inicio de sesión");
        setMessageType("error");
      }
    } catch {
      setMessage("❌ No se pudo conectar al servidor");
      setMessageType("error");
    }
  };

  const handleFaceLogin = async (faceEmbedding) => {
    try {
      const res = await fetch("/api/auth/login-face", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ faceEmbedding }),
      });

      const data = await res.json();
      console.log("🟢 RESPUESTA DEL LOGIN FACIAL:", data);


      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("nombreUsuario", data.nombreUsuario || "Usuario");
        router.push("/menu");
        return true;
      } else {
        setMessage(data.error || "❌ No se reconoció el rostro");
        setMessageType("error");
        return false;
      }
    } catch {
      setMessage("❌ Error al conectar con el servidor");
      setMessageType("error");
      return false;
    }
  };

  return (
    // CAMBIOS VISUALES: Fondo gris claro y centrado minimalista.
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <motion.div
        // CAMBIOS VISUALES: Contenedor más pequeño, sombra sutil, bordes redondeados y fondo blanco puro.
        className="bg-white rounded-xl shadow-lg w-full max-w-sm md:max-w-md overflow-hidden"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* 🧾 Login con email y contraseña (ahora todo en un solo bloque) */}
        <div className="w-full p-8 flex flex-col space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800">
              Bienvenido
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Inicia sesión o usa tu rostro.
            </p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              // CAMBIOS VISUALES: Inputs simples con borde sutil.
              className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition"
              required
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                // CAMBIOS VISUALES: Inputs simples con borde sutil.
                className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg pr-10 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                // CAMBIOS VISUALES: Icono de color gris oscuro.
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              // CAMBIOS VISUALES: Botón de color sólido azul, simple.
              className="w-full py-3 rounded-lg font-semibold text-white bg-yellow-600 hover:bg-yellow-700 transition duration-150 shadow-md"
            >
              Entrar
            </motion.button>

            {message && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`text-center font-medium mt-2 text-sm ${
                  messageType === "error"
                    ? "text-red-600"
                    : messageType === "success"
                    ? "text-green-600"
                    : "text-gray-600"
                }`}
              >
                {message}
              </motion.p>
            )}
          </form>

          {/* 🔹 Separador y Links */}
          <div className="text-center text-sm space-y-3">
            <div className="flex items-center justify-center space-x-2 text-gray-400 my-4">
              <span className="flex-1 border-t border-gray-200"></span>
              <span className="text-xs uppercase">o usa</span>
              <span className="flex-1 border-t border-gray-200"></span>
            </div>

            {/* 📸 Sección de Login Facial - Integrada en el bloque principal */}
            <div className="flex flex-col items-center justify-center space-y-3">
              <h2 className="text-base font-medium text-gray-700">Login Facial</h2>
              {/* CAMBIOS VISUALES: Contenedor más simple para FaceLogin */}
              <div className="bg-gray-100 rounded-lg p-2 border border-gray-200">
                <FaceLogin onCapture={handleFaceLogin} />
              </div>
              <p className="text-xs text-gray-500 text-center px-2">
                Mira a la cámara para iniciar sesión.
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100 mt-4 space-y-2">
              <Link href="/recover" className="block text-yellow-600 hover:text-yellow-700 hover:underline transition">
                ¿Olvidaste tu contraseña?
              </Link>
              <Link href="/register" className="block text-yellow-600 hover:text-yellow-700 hover:underline transition">
                Crear cuenta
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}