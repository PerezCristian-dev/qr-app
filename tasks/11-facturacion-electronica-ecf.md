---
status: pending
phase: 3
estimated: 3-4 weeks
depends_on: [01, 02, 03, 04, 05, 06, 07, 08]
priority: high
owner: ""
---

# Task 11: Facturación Electrónica e-CF — Plan Completo de Integración

## Contexto y Objetivo

Mesero añade un nuevo plan de servicio **"Mesero e-CF"** (DOP 12,000 de onboarding + suscripción mensual) que habilita la emisión de Comprobantes Fiscales Electrónicos (e-CF) para restaurantes según la Ley 32-23 de la República Dominicana. La fecha límite de DGII para PyMEs es **15 de mayo 2026**.

El flujo de integración usa **TheFactoryHKA** como proveedor e-CF certificado ante la DGII, **n8n** como orquestador de automatizaciones, y **WhatsApp Business** para comunicación con el equipo interno de certificación.

---

## Modelo de Negocio

### Estructura de Precios

| Concepto | Costo | Frecuencia |
|---|---|---|
| Onboarding e-CF (setup + certificación DGII) | **DOP 12,000** | Una vez |
| Suscripción mensual Mesero e-CF | **DOP 2,500** | Mensual |
| Certificado de Firma Digital (Viafirma/CCSD) | ~DOP 2,360 | Anual (a cargo del cliente) |
| Cuota TheFactoryHKA (por volumen) | A negociar | Mensual (absorbido o trasladado) |

### Propuesta de Valor

- El restaurante no necesita entender el proceso técnico de DGII — Mesero lo gestiona por completo
- De la solicitud a emisión activa: **7–14 días hábiles** garantizados
- El cajero simplemente marca un pedido como "Pagado" en el dashboard → el e-CF se emite automáticamente
- Cero software adicional para el cliente
- Almacenamiento 10 años incluido (vía TheFactoryHKA)

---

## Flujo Completo del Sistema

### A. Flujo de Registro (Cliente Nuevo)

```
1. Cliente se registra en Mesero
   └─► Al registrarse, opción: "¿Deseas Facturación Electrónica? (+DOP 12,000)"
       ├─► NO → plan FREE/PRO normal
       └─► SÍ → activa flujo e-CF onboarding
           └─► Redirige a /onboarding/ecf (formulario multi-paso)
```

### B. Formulario de Onboarding e-CF (Multi-paso)

**Paso 1 — Datos Fiscales de la Empresa**
- Nombre comercial / razón social
- RNC (Registro Nacional del Contribuyente)
- Dirección fiscal
- Tipo de contribuyente (persona física / jurídica)
- Tipos de e-CF a emitir (E32 consumidor final es el principal para restaurantes)

**Paso 2 — Representante Legal**
- Nombre completo
- Número de cédula
- Cargo
- Upload: Registro Mercantil (PDF/imagen, max 10MB)
- Upload: Copia de cédula del Representante Legal (o poder especial)

**Paso 3 — Representante Fiscal ante DGII** *(si difiere del Legal)*
- Nombre del Representante Tributario
- Correo electrónico
- Teléfono de contacto
- Número móvil / flota
- Dirección de residencia

**Paso 4 — Confirmación y Pago**
- Resumen de datos ingresados
- Cobro inicial DOP 12,000 (integración Azul/CardNet)
- Al confirmar pago → estado `ECF_PENDING_REVIEW`

### C. Flujo Interno de Certificación (n8n + WhatsApp)

```
Pago confirmado
  → n8n Webhook recibe evento
      → Formatea mensaje estructurado
          → WhatsApp Business: notifica al operador de certificación
              → Operador descarga documentos desde Mesero Admin
                  → Inicia proceso ante DGII + Viafirma
                      → Actualiza estado en Mesero Admin
                          → Email automático al cliente con progreso
```

**Mensaje WhatsApp al Operador (formato):**
```
🧾 *NUEVO CLIENTE e-CF — Mesero*

Empresa: [Nombre]
RNC: [RNC]
Tipo: [persona física/jurídica]
e-CFs: [tipos]

Representante Legal: [Nombre]
Cédula: [Número]

Rep. Tributario: [Nombre]
Correo: [email]
Tel: [teléfono]
Móvil: [número]
Dirección: [dirección]

📎 Documentos: [Link al panel admin]
💳 Pago: DOP 12,000 ✅

Siguiente paso: Descarga docs y crea cuenta en TheFactoryHKA
```

### D. Flujo de Emisión (Operación Diaria)

```
Cajero marca pedido como "Pagado" en dashboard
  → API /api/orders/[id]/pay
      → Verifica tenant.ecfEnabled === true
          ├─► NO → solo actualiza estado a PAID
          └─► SÍ → llama TheFactoryHKA API
                    → Construye XML e-CF (tipo E32 — consumidor final)
                    → Firma digital automática
                    → DGII valida en tiempo real
                    → Guarda e-NCF en DB
                    → Envía PDF al cliente (email / WhatsApp opcional)
                    → Actualiza pedido: status PAID, ecfStatus ISSUED
```

---

## Arquitectura Técnica

### Nuevos Campos en Schema Prisma

```prisma
model Tenant {
  // ... campos existentes ...
  ecfEnabled        Boolean   @default(false)
  ecfStatus         EcfStatus @default(NONE)
  ecfRnc            String?
  ecfBusinessName   String?
  ecfCertExpiry     Date?     // fecha expiración firma digital
  ecfProviderId     String?   // ID en TheFactoryHKA
  ecfProviderToken  String?   // token encriptado
  ecfOnboardingData Json?     // datos del formulario (encriptado en reposo)
}

model Order {
  // ... campos existentes ...
  paidAt     DateTime?
  ecfStatus  OrderEcfStatus @default(NONE)
  ecfNumber  String?        // e-NCF emitido: E3200000001
  ecfXml     String?        // XML firmado (respaldo)
  ecfPdfUrl  String?        // URL PDF en DO Spaces
}

enum EcfStatus {
  NONE              // no solicitó e-CF
  PENDING_PAYMENT   // formulario completado, pago pendiente
  PENDING_REVIEW    // pago confirmado, pendiente revisión interna
  IN_PROGRESS       // certificación en proceso ante DGII
  ACTIVE            // certificado y emitiendo
  SUSPENDED         // certificado vencido o problema
  REJECTED          // documentación rechazada
}

enum OrderEcfStatus {
  NONE      // no aplica (tenant sin e-CF)
  PENDING   // pedido pagado, e-CF en cola
  ISSUED    // e-CF emitido exitosamente
  FAILED    // error al emitir (reintento automático)
  EXEMPT    // exento por monto o categoría
}
```

### Nuevas Rutas API

```
POST /api/onboarding/ecf               — Guarda formulario, crea intención de pago
POST /api/onboarding/ecf/pay           — Confirma pago, dispara webhook n8n
GET  /api/onboarding/ecf/status        — Estado del proceso (polling desde frontend)
POST /api/orders/[id]/pay              — Marca pagado + emite e-CF si aplica
GET  /api/orders/[id]/ecf              — Descarga PDF del e-CF
POST /api/admin/ecf/status             — Actualiza estado (panel interno Mesero Staff)
POST /api/webhooks/n8n/ecf-update      — n8n notifica cambios de estado al operador
```

### Integración TheFactoryHKA

```typescript
// packages/shared/src/ecf/thefactory.ts

interface ECFInvoice {
  eNCFType: 'E32';          // consumidor final para restaurantes
  rnc: string;              // RNC del emisor
  customerName?: string;    // nombre del cliente (opcional para e32)
  customerRnc?: string;     // RNC del comprador (opcional para e32)
  items: ECFLineItem[];
  subtotalCents: number;
  itbisCents: number;       // 18%
  serviceChargeCents: number; // 10%
  totalCents: number;
  paymentMethod: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';
}

// POST https://factura.thefactoryhka.com.do/api/v1/invoices
// Authorization: Bearer {ecfProviderToken}
```

### Integración n8n

**Workflow 1: Nuevo cliente e-CF**
```
Trigger: Webhook POST /webhooks/mesero/new-ecf-client
  → Set Node: Formatea datos del cliente
  → WhatsApp Node: Notifica operador
  → Google Sheets Node: Registra en log de clientes e-CF
  → HTTP Request: Crea cliente en TheFactoryHKA (cuando tenga credenciales)
  → Email Node (SendGrid): Confirmación al cliente
```

**Workflow 2: Actualización de estado**
```
Trigger: WhatsApp Trigger (mensaje entrante del operador)
  → Switch Node: parse comando ("ACTIVO [tenantId]", "RECHAZADO [tenantId]", etc.)
  → HTTP Request: PUT /api/admin/ecf/status en Mesero
  → WhatsApp Node: Confirma acción al operador
  → Email Node: Notifica al cliente el cambio
```

**Workflow 3: Alerta certificado por vencer**
```
Trigger: Schedule (diario 9am)
  → HTTP Request: GET /api/admin/ecf/expiring (tenants con cert < 30 días)
  → WhatsApp Node: Alerta operador con lista
  → Email Node: Notifica a cada cliente afectado
```

---

## Dashboard — Cambios de UI

### Para el Cajero (Pantalla de Pedidos)

- Botón **"Marcar como Pagado"** en cada pedido activo
- Al hacer clic: modal de confirmación con método de pago (Efectivo / Tarjeta / Transferencia)
- Si `ecfEnabled`: muestra spinner "Emitiendo e-CF…" → cuando completa muestra número e-NCF
- Botón **"Imprimir / Enviar e-CF"** → abre PDF o envía por WhatsApp al cliente

### Para el Dueño (Dashboard > Configuración)

- Nueva sección **"Facturación Electrónica"**
  - Estado actual (badge: NONE / EN PROCESO / ACTIVO)
  - Si NONE: CTA "Activar Facturación Electrónica — DOP 12,000"
  - Si EN PROCESO: timeline con pasos completados / pendientes
  - Si ACTIVO: fecha vencimiento firma digital, contador de e-CFs emitidos, enlace a portal TheFactoryHKA

### Para el Dueño (Dashboard > Reportes)

- Filtro adicional: "Solo pedidos con e-CF"
- Columna e-NCF en tabla de pedidos
- Exportación CSV incluye número e-NCF y estado

### Pantalla de Registro (Nueva)

- Checkbox al final del registro: **"Quiero activar Facturación Electrónica (e-CF) — DOP 12,000 de onboarding"**
- Si marca el checkbox: después del registro básico redirige a `/onboarding/ecf`

---

## Secuencia de Implementación

### Fase 1 — Infraestructura (Semana 1)
- [ ] Migración Prisma: nuevos campos `Tenant.ecf*` y `Order.ecf*`
- [ ] Crear `EcfStatus` y `OrderEcfStatus` enums
- [ ] Página `/onboarding/ecf` — formulario multi-paso (sin pago por ahora)
- [ ] Upload de documentos a DO Spaces (carpeta privada `ecf-docs/[tenantId]/`)
- [ ] Endpoint `POST /api/onboarding/ecf` — guarda datos, estado `PENDING_PAYMENT`

### Fase 2 — Pago y Notificación (Semana 1-2)
- [ ] Integrar Azul/CardNet para cobro DOP 12,000
- [ ] Webhook de confirmación de pago → actualiza a `PENDING_REVIEW`
- [ ] Configurar n8n: Workflow 1 (nuevo cliente → WhatsApp)
- [ ] Configurar Meta Business Account + WhatsApp Business API
- [ ] Endpoint `POST /api/admin/ecf/status` (protegido MESERO_STAFF)
- [ ] Workflow n8n 2: operador responde por WhatsApp → actualiza estado en Mesero

### Fase 3 — Emisión (Semana 2-3)
- [ ] Wrapper TheFactoryHKA API en `packages/shared/src/ecf/`
- [ ] Endpoint `POST /api/orders/[id]/pay` con lógica e-CF
- [ ] Botón "Marcar como Pagado" en dashboard cajero con modal de método de pago
- [ ] Construcción XML e-CF tipo E32 con ITBIS 18% + cargo servicio 10% como ítems separados
- [ ] Guardado e-NCF en Order, PDF en DO Spaces
- [ ] Manejo de errores: cola de reintentos para e-CFs fallidos

### Fase 4 — Experiencia Completa (Semana 3-4)
- [ ] Sección "Facturación Electrónica" en configuración del tenant
- [ ] Timeline visual del proceso de certificación
- [ ] Workflow n8n 3: alertas de vencimiento
- [ ] Exportación CSV con datos e-CF
- [ ] Página de landing actualizada mencionando el plan e-CF
- [ ] Testing end-to-end en ambiente demo TheFactoryHKA

---

## Gotchas y Consideraciones Críticas

### Legales / DGII
- **El certificado de firma digital se emite a una persona física**, no a la empresa. Esto significa que si el representante autorizado cambia, hay que renovar el certificado.
- **La secuencia e-NCF es sagrada** — ya está documentado en CLAUDE.md. Usar locks a nivel de DB para asignar números secuenciales. La DGII rechaza duplicados y saltos de secuencia.
- **Tipos de e-CF para restaurantes**: E32 (consumidor final, sin RNC del comprador) es el 99% de los casos. E31 (crédito fiscal) cuando el cliente es empresa con RNC.
- **ITBIS y cargo de servicio**: deben aparecer como líneas separadas en el XML, no embebidos en el precio del ítem. Ya está en CLAUDE.md.
- **Fecha límite**: 15 de mayo 2026 para PyMEs. Urgente.

### Técnicos
- **Token de TheFactoryHKA**: almacenar encriptado en DB (`ecfProviderToken`), nunca en logs.
- **Documentos de onboarding**: carpeta privada en DO Spaces con acceso firmado temporal (pre-signed URLs). Nunca públicos.
- **Retry logic**: si TheFactoryHKA falla al emitir, el pedido debe quedar en `OrderEcfStatus.FAILED` y reintentarse con backoff. No bloquear el pago del cliente esperando la respuesta.
- **Timeout**: la validación DGII es en segundos pero puede tomar hasta 30s en picos. Hacer la emisión de e-CF asíncrona (queue) si la respuesta supera 5s.
- **El cajero no debe esperar**: el flujo es mark-as-paid → respuesta inmediata → e-CF se emite en background → notificación push/SSE cuando completa.

### Operacionales
- **n8n self-hosted vs cloud**: si ya tienen n8n self-hosted, usarlo. Si no, n8n Cloud tiene plan gratuito (5 workflows activos, 5k ejecuciones/mes) — suficiente para empezar.
- **WhatsApp Business**: necesitan número dedicado (no personal). Twilio o Meta Business directo. Ya tienen Twilio en el stack.
- **El operador de certificación responde por WhatsApp**: el Workflow 2 de n8n debe parsear comandos simples como "ACTIVO 12345" para actualizar estados automáticamente sin UI adicional.

### Negocio
- **Contactar TheFactoryHKA primero**: el PLAN INVERSIONISTA es el más adecuado para una plataforma SaaS que onboardea múltiples clientes. Negociar precio por volumen (precio por restaurante/mes en lugar de fijo).
- **Alternativa TheFactoryHKA**: ef2.do (RD$2,499/mes, API ilimitada) es más transparente en pricing y tiene documentación pública completa en `doc.ef2.do`. Considerar como backup.
- **Los DOP 12,000 cubren**: tiempo operativo del equipo interno (3-5 horas de trabajo), costo de certificación en TheFactoryHKA, y margen. El certificado Viafirma (~DOP 2,360/año) va por cuenta del cliente.

---

## Criterios de Aceptación

- [ ] Un restaurante puede solicitar el plan e-CF desde el registro o desde su dashboard
- [ ] El formulario de onboarding valida todos los campos requeridos y permite subir documentos
- [ ] Al confirmar pago, el operador recibe WhatsApp con todos los datos en < 2 minutos
- [ ] El operador puede actualizar el estado vía WhatsApp y el cliente recibe email automático
- [ ] El cajero puede marcar pedidos como pagados con método de pago
- [ ] Si `ecfEnabled`, cada pago genera un e-CF tipo E32 en < 30 segundos
- [ ] El e-CF fallido no bloquea el flujo del cajero — se reintenta automáticamente
- [ ] El PDF del e-CF es descargable desde el historial de pedidos
- [ ] `pnpm typecheck && pnpm build` pasa sin errores

---

## Manual Verification

1. Registrar nuevo tenant con checkbox e-CF activado
2. Completar formulario multi-paso — verificar validación de cada campo
3. Confirmar pago DOP 12,000 (usar tarjeta de test Azul)
4. Verificar WhatsApp del operador recibe mensaje en < 2 min
5. Operador envía "ACTIVO [tenantId]" por WhatsApp → verificar que estado cambia en dashboard
6. Cliente recibe email de confirmación
7. Cajero abre pedido activo → clic "Marcar como Pagado" → selecciona método
8. Verificar e-NCF aparece en el pedido (ambiente demo TheFactoryHKA)
9. Descargar PDF del e-CF desde el dashboard
10. Verificar que pedido sin e-CF habilitado sigue funcionando igual

---

## Próximos Pasos Inmediatos

1. **Contactar TheFactoryHKA** en `contactanos@thefactoryhka.com.do` / `(829) 659-0532` para negociar PLAN INVERSIONISTA
2. **Crear cuenta en n8n** (cloud o self-hosted)
3. **Configurar Meta Business Account** + número WhatsApp dedicado para operaciones
4. **Obtener credenciales de prueba** de TheFactoryHKA (portal demo: `demofactura.thefactoryhka.com.do`)
5. Comenzar Fase 1 del plan técnico

---

## Completion Notes
*(fill in when status: done)*
