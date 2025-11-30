export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">
          Sistema de Gestión Documental y Pagos
        </h1>
        <p className="text-xl text-gray-600">
          Escuela Superior La Pontificia
        </p>
        <div className="mt-8">
          <a
            href="/login"
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition inline-block"
          >
            Iniciar Sesión
          </a>
        </div>
      </div>
    </main>
  )
}

