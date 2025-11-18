"use client";
import { useState } from "react";
import { Mail, Loader } from "lucide-react";
import { motion } from "framer-motion";

// --- Stubs and Helpers for Preview Environment ---

// Simulación de Link para el entorno de previsualización
const FakeLink = ({ href, children, className }) => (
  <a href={href} className={className} onClick={() => console.log(`[Link] Navegando a: ${href}`)}>
    {children}
  </a>
);

export default function RecoverPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRecover = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setIsLoading(true);

    try {
      // --- SIMULACIÓN DE LLAMADA API ---
      // Simula el tiempo de red para que el estado de carga sea visible
      await new Promise(resolve => setTimeout(resolve, 1500)); 

      // Lógica de simulación:
      // Si el email incluye "error", simula un fallo para probar el mensaje de error.
      if (email.toLowerCase().includes("error")) {
        setError("❌ Este correo no está registrado. Verifica la dirección.");
      } else {
        // Simula el éxito y muestra el mensaje
        setMessage("✅ Enlace de recuperación enviado. Revisa tu bandeja de entrada.");
        // En una aplicación real, se vaciaría el campo: setEmail("");
      }
      // --- FIN SIMULACIÓN ---

    } catch (err) {
      setError("❌ Error en la conexión. Inténtalo de nuevo más tarde.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // ESTILO: Fondo gris claro y centrado minimalista
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        // Contenedor con sombra sutil y bordes redondeados
        className="bg-white rounded-xl shadow-2xl w-full max-w-sm md:max-w-md overflow-hidden"
      >
        <form
          onSubmit={handleRecover}
          className="p-8 flex flex-col space-y-6"
        >
          <div className="text-center space-y-1">
            <Mail size={32} className="text-yellow-500 mx-auto" />
            <h1 className="text-2xl font-bold text-gray-800">
              Recuperar Contraseña
            </h1>
            <p className="text-gray-500 text-sm">
              Ingresa tu correo para recibir un enlace de recuperación.
            </p>
          </div>

          {/* Mensajes de feedback con animación */}
          {(message || error) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-lg text-sm font-medium transition ${
                message ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {message || error}
            </motion.div>
          )}

          {/* Input Correo electrónico con foco amarillo */}
          <input
            type="email"
            placeholder="Ingresa tu correo registrado"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading || message}
            className="border border-gray-300 text-gray-800 p-3 w-full rounded-lg focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition disabled:bg-gray-50 disabled:cursor-not-allowed"
            required
          />

          {/* 💡 Botón principal con estilo y animación condicionales */}
          <motion.button
            type="submit"
            disabled={isLoading || message}
            whileHover={!isLoading && !message ? { scale: 1.02 } : {}}
            whileTap={!isLoading && !message ? { scale: 0.98 } : {}}
            className={`w-full py-3 rounded-lg font-semibold shadow-md transition flex items-center justify-center ${
              isLoading || message
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-yellow-500 hover:bg-yellow-600 text-gray-900 cursor-pointer"
            }`}
          >
            {isLoading ? (
              <>
                <Loader size={20} className="animate-spin mr-2" />
                Enviando...
              </>
            ) : message ? (
              "Enlace Enviado"
            ) : (
              "Enviar enlace de recuperación"
            )}
          </motion.button>
          
          {/* 🔹 Enlace para volver con estilo amarillo */}
          <p className="text-center text-gray-500 text-sm pt-3 border-t border-gray-100">
              ¿Recordaste tu contraseña?{" "}
              <FakeLink
                href="/login"
                className="text-yellow-600 hover:underline hover:text-yellow-700 transition font-medium"
              >
                Volver a Iniciar sesión
              </FakeLink>
            </p>
        </form>
      </motion.div>
    </main>
  );
}