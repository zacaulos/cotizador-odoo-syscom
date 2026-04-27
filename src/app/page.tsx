import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-900">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-blue-600 mb-4">
          Cotizador de Seguridad Inteligente
        </h1>
        <p className="text-lg text-slate-600 mb-8">
          Diseña tu sistema de vigilancia ideal en minutos. Nuestro asistente guiado por IA te ayudará a elegir las cámaras y equipos que mejor se adaptan a tu espacio.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
          <div className="p-4 border border-slate-100 rounded-lg bg-blue-50">
            <span className="text-2xl mb-2 block">🎯</span>
            <h3 className="font-bold mb-1">Personalizado</h3>
            <p className="text-sm text-slate-500">Configurado a la medida de tu propiedad.</p>
          </div>
          <div className="p-4 border border-slate-100 rounded-lg bg-green-50">
            <span className="text-2xl mb-2 block">⚡</span>
            <h3 className="font-bold mb-1">Instantáneo</h3>
            <p className="text-sm text-slate-500">Precios reales de Syscom al momento.</p>
          </div>
          <div className="p-4 border border-slate-100 rounded-lg bg-purple-50">
            <span className="text-2xl mb-2 block">📦</span>
            <h3 className="font-bold mb-1">Listo para Odoo</h3>
            <p className="text-sm text-slate-500">Sincronización directa con tu CRM.</p>
          </div>
        </div>

        <Link 
          href="/wizard"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-10 rounded-full transition-all transform hover:scale-105 shadow-lg"
        >
          Comenzar Mi Cotización →
        </Link>
      </div>
      
      <footer className="mt-12 text-slate-400 text-sm">
        Integrado con Syscom API & Odoo ERP
      </footer>
    </main>
  );
}
