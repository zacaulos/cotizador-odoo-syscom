# Plan de Proyecto: Cotizador Web de Sistemas de Seguridad (Syscom + Odoo)

Este documento detalla la investigación y el plan para desarrollar un cotizador web inteligente que permita a los clientes configurar sus sistemas de seguridad (principalmente cámaras) de manera guiada, integrándose en tiempo real con Syscom para productos y cotizaciones, y con Odoo para el seguimiento comercial.

## 1. Objetivos del Proyecto
*   **Facilidad de uso:** Un flujo tipo "Wizard" (asistente) que no requiera conocimientos técnicos avanzados del cliente.
*   **Inteligencia:** Recomendaciones automáticas basadas en IA según las necesidades del espacio y seguridad.
*   **Integración Syscom:** Obtención de precios, stock y generación de "Wishlist" (carrito) en la plataforma de Syscom.
*   **Integración Odoo:** Creación automática de presupuestos (Sales Orders) en Odoo vinculados a los productos de Syscom.
*   **Eficiencia:** Reutilización de los "skills" existentes (`syscom-to-odoo` y `syscom-wishlist`) como base lógica.

## 2. Arquitectura Propuesta
Se optará por una **Arquitectura Web Standalone** para máxima flexibilidad y velocidad de respuesta.

*   **Frontend:** React con Next.js (TypeScript) y Tailwind CSS.
*   **Backend:** Next.js API Routes (Node.js).
*   **Base de Datos:** PostgreSQL o Redis (para persistencia temporal de cotizaciones).
*   **Servicio de IA:** Gemini API (para el motor de recomendaciones).
*   **Capa de Integración:** Bridge hacia los scripts existentes en `/root/.openclaw/workspace/skills/`.

## 3. El Wizard (Flujo del Cliente)

### Paso 1: Definición del Escenario
El usuario selecciona el tipo de propiedad:
- Residencial (Casa/Departamento)
- Comercial (Oficina/Tienda)
- Industrial (Bodega/Fábrica)
- Exterior/Perimetral

### Paso 2: Evaluación de Necesidades (Input para IA)
Preguntas clave:
- ¿Cuántos puntos de vigilancia necesitas cubrir?
- ¿Qué nivel de detalle buscas? (Identificación de rostros, placas, o solo movimiento general).
- ¿Condiciones de luz? (Total oscuridad, contraluz, exterior).
- ¿Cuántos días de grabación necesitas respaldar?

### Paso 3: Recomendación Inteligente (AI Engine)
La IA procesa las respuestas y consulta el catálogo de Syscom (vía `syscom-to-odoo` logic) para proponer:
- **Kit de Cámaras:** Modelos específicos (Ej: Hikvision IP 4MP).
- **Grabador (NVR/DVR):** Compatible con el número de cámaras y resolución.
- **Almacenamiento:** Disco duro calculado según los días de respaldo solicitados.
- **Accesorios:** Fuentes de poder, transceptores o cableado necesario.

### Paso 4: Personalización y Revisión
El cliente puede ajustar cantidades o cambiar modelos sugeridos por alternativas de mayor/menor costo.

### Paso 5: Generación de Cotización
Al confirmar, el sistema realiza tres acciones:
1.  **En Syscom:** Crea una "Lista de Deseos" con todos los productos para que el equipo de compras pueda procesarlo rápidamente.
2.  **En Odoo:** Crea una "Orden de Venta" (Presupuesto) con el nombre del cliente y los productos vinculados.
3.  **Al Cliente:** Genera un PDF o link de seguimiento con su cotización formal.

## 4. Integraciones Técnicas (Reutilización de Skills)

Aprovecharemos la lógica ya desarrollada en el VPS:

*   **`syscom-to-odoo`**: Utilizaremos la lógica de `syscom-import.js` para asegurar que cualquier producto recomendado por la IA esté correctamente dado de alta en Odoo con precios y fotos actualizadas.
*   **`syscom-wishlist`**: Utilizaremos `syscom-wishlist.js` para convertir el carrito final del Wizard en una lista real en la cuenta de Syscom.
*   **`odoo-operator`**: Utilizaremos las credenciales y patrones de conexión definidos en `.secrets/odoo-digiall.env`.

## 5. Fases de Implementación

### Fase 1: Setup y API Bridge (Semana 1)
- Configurar el proyecto Next.js en `/home/dev/projects/cotizadorOdooSyscom`.
- Crear los API Endpoints que llamen a los scripts de Python/Node existentes en `.openclaw`.
- Validar conectividad con Syscom API (OAuth2).

### Fase 2: Motor de Recomendación IA (Semana 2)
- Diseñar el prompt de sistema para Gemini.
- Implementar la lógica de filtrado de productos de Syscom basados en categorías (Cámaras, NVR, Discos Duros).
- Probar la precisión de las recomendaciones.

### Fase 3: Desarrollo del Wizard UI (Semana 3)
- Construir la interfaz paso a paso.
- Implementar el carrito de compras local.
- Diseño responsivo para que funcione en móviles.

### Fase 4: Integración Final y Cierre (Semana 4)
- Flujo completo: Wizard -> Odoo -> Syscom Wishlist.
- Generación de PDF de cotización.
- Pruebas de usuario y ajustes finos.

## 6. Siguientes Pasos Inmediatos
1.  **Inicializar el repositorio** en este directorio.
2.  **Crear un prototipo del paso 1 y 2** del Wizard para validar el flujo visual.
3.  **Configurar el API Bridge** para poder buscar productos de Syscom desde la web.

---
*Plan preparado por Gemini CLI para Carlos Rodríguez / Oscar.*
