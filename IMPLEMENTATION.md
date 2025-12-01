# Documentación de Implementación

Este documento detalla las decisiones de arquitectura, soluciones técnicas, optimizaciones y funcionalidades implementadas en la aplicación de chat móvil.

## 1. Decisiones de Arquitectura

### Arquitectura Actual vs. Clean Architecture

Para este proyecto, se ha optado por una **Arquitectura por Capas (Component-Hook-Service)** en lugar de una implementación estricta de Clean Architecture.

**Estructura de la Solución:**
`UI (Components) <-> State Management (Zustand Hooks) <-> Services (Logic) <-> Data Access (Drizzle/SQLite)`

#### ¿Por qué esta decisión?
1.  **Velocidad de Desarrollo**: Clean Architecture introduce múltiples capas de abstracción (Casos de Uso, Repositorios, DTOs, Mappers) que añaden una cantidad significativa de "boilerplate" (código repetitivo). Para el alcance de esta aplicación, una arquitectura más directa permite iteraciones más rápidas.
2.  **Naturaleza de React Native**: En el ecosistema de React, los Hooks actúan naturalmente como controladores y gestores de estado. Acoplar Zustand directamente a los servicios permite una gestión de estado reactiva y eficiente sin la sobrecarga de capas intermedias excesivas.
3.  **Simplicidad**: Facilita la incorporación de nuevos desarrolladores que ya conocen patrones estándar de React, sin necesidad de aprender una estructura de carpetas compleja y altamente desacoplada.

#### Ventajas y Desventajas

| Característica | Arquitectura Actual (Hooks/Services) | Clean Architecture |
| :--- | :--- | :--- |
| **Velocidad de Desarrollo** | Alta | Media/Baja (requiere más configuración) |
| **Boilerplate** | Bajo | Alto |
| **Testabilidad** | Alta (Mocking de Servicios/Hooks) | Muy Alta (Desacoplamiento total) |
| **Mantenibilidad** | Buena (Separación lógica clara) | Excelente (A largo plazo y gran escala) |
| **Escalabilidad** | Media/Alta | Muy Alta |

#### Diagrama de Flujo de Datos
```mermaid
graph LR
    A[Componente UI] -->|Llama a| B(Custom Hook / Store)
    B -->|Ejecuta Lógica| C{Servicio}
    C -->|Consulta/Escribe| D[(Base de Datos SQLite)]
    D -->|Retorna Datos| C
    C -->|Actualiza Estado| B
    B -->|Renderiza| A
```

---

## 2. Refactorización de Interfaz de Usuario (UI/UX)

Se ha realizado una refactorización completa de la capa visual para mejorar la experiencia de usuario y la fidelidad visual.

*   **Rediseño de Componentes**: Todos los componentes (`ChatListItem`, `MessageBubble`, `ChatInput`) han sido rediseñados para ofrecer una estética moderna y limpia.
*   **Feedback Háptico y Visual**: Implementación de estados de "presionado" (`Pressable` con animaciones de escala y opacidad) para dar respuesta inmediata a las interacciones del usuario.
*   **Optimización Visual**: Uso estratégico de componentes nativos y ligeros para asegurar que la interfaz responda a 60 FPS, incluso durante transiciones complejas.

---

## 3. Soluciones Implementadas (Bug Fixes)

### A. Ordenamiento de Mensajes
*   **Problema Original**: Los mensajes nuevos aparecían en la parte superior de la lista o en orden incorrecto, dificultando la lectura natural del chat.
*   **Causa Raíz**: La lista (`FlatList`) renderizaba los elementos en el orden del array (índice 0 arriba). Si el array estaba ordenado por fecha ascendente, el mensaje más antiguo quedaba arriba, pero al agregar uno nuevo al final, este aparecía abajo fuera de la vista inicial si no se hacía scroll.
*   **Solución Técnica**:
    1.  Se implementó `inverted={true}` en el `FlatList`. Esto invierte visualmente la lista y hace que el "inicio" de la lista sea la parte inferior de la pantalla.
    2.  Se ordenaron los datos de mensajes por fecha descendente (el más nuevo primero).
*   **Resultado**: Los mensajes nuevos aparecen abajo (pegados al teclado/input) y el historial se carga hacia arriba, comportamiento estándar en apps de mensajería.

### B. Superposición del Teclado
*   **Problema Original**: Al abrir el teclado para escribir, el campo de entrada (`ChatInput`) quedaba oculto detrás del teclado.
*   **Causa Raíz**: El sistema operativo no ajustaba automáticamente el `viewport` de la aplicación al aparecer el teclado virtual.
*   **Solución Técnica**:
    1.  Se envolvió la pantalla de chat en un `KeyboardAvoidingView`.
    2.  Configuración específica para iOS (`behavior="padding"`) y Android.
    3.  Ajuste fino con `keyboardVerticalOffset` para compensar la altura del header de navegación.
    ```tsx
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
    ```

---

## 4. Rendimiento y Optimizaciones

Se han aplicado optimizaciones críticas en base de datos y renderizado.

### A. Optimización de Consultas (Base de Datos)
*   **Problema**: La carga inicial de chats realizaba múltiples consultas secuenciales (N+1 query problem) para obtener participantes y últimos mensajes de cada chat.
*   **Solución**: Implementación de **Single Query Fetching** utilizando el Query Builder Relacional de Drizzle ORM.
*   **Detalle Técnico**:
    ```typescript
    // Antes: Múltiples consultas (Lento)
    // Chats -> Loop -> GetParticipants -> GetLastMessage

    // Ahora: Una sola consulta optimizada (Rápido)
    const userChats = await db.query.chatParticipants.findMany({
      where: eq(chatParticipants.userId, currentUserId),
      with: {
        chat: {
          with: {
            participants: true,
            messages: { orderBy: desc(messages.timestamp), limit: 20 }
          }
        }
      }
    });
    ```
*   **Impacto**: Reducción drástica del tiempo de carga de la lista de chats y menor consumo de CPU/Batería.

### B. Optimización de Listas
1.  **Virtualización (`FlatList`)**:
    *   Solo se renderizan los mensajes visibles.
    *   `initialNumToRender={15}`, `maxToRenderPerBatch={10}`, `windowSize={5}`.
2.  **Paginación (Infinite Scroll)**:
    *   Carga de mensajes históricos bajo demanda usando cursor basado en timestamp.
3.  **Memoización**:
    *   Uso de `useMemo` para cálculos de insignias (badges) y nombres de chat.

---

## 5. Features Principales Implementadas

### A. Gestión de Chats
*   **Creación**: Selección de usuarios y verificación de chats existentes.
*   **Eliminación con Confirmación**:
    *   **Interacción**: "Long Press" en un elemento de la lista de chats.
    *   **Seguridad**: Alerta de confirmación nativa (Destructive Action) para prevenir borrados accidentales.
    *   **Implementación**: Eliminación en cascada (mensajes -> participantes -> chat) asegurando integridad referencial.

### B. Badge de Mensajes No Leídos
*   **Funcionalidad**: Indicador visual en tiempo real de mensajes pendientes.
*   **Lógica**: Cálculo dinámico (`messages.filter`) excluyendo mensajes propios y mensajes ya leídos.
*   **UI**:
    *   Contador rojo vibrante.
    *   Muestra "99+" si excede el límite visual.
    *   Actualización instantánea al recibir nuevos mensajes (gracias a la suscripción reactiva del store).

### C. Interfaz de Chat y Multimedia
*   **Envío de Imágenes**: Integración con galería, compresión local y almacenamiento.
*   **Confirmaciones de Lectura**: Doble check azul/gris para estados `READ`/`DELIVERED`.

---

## 6. Features Adicionales

### A. Sistema de Eliminación y Edición de Mensajes
*   **Soft Delete**: Los mensajes se marcan como `isDeleted` en lugar de borrarse físicamente.
*   **Edición**: Actualización de texto preservando historial.
*   **UX**: Menú contextual personalizado y feedback visual claro ("This message was deleted").

### B. Componentes Base (Pre-existentes)
*   **Sistema de Temas**: La aplicación utiliza un sistema de temas (Claro/Oscuro) preexistente que ha sido respetado e integrado en los nuevos componentes refactorizados. Todos los nuevos desarrollos utilizan `useColorScheme` y componentes `Themed` para mantener la coherencia visual.

---

## 7. Internacionalización y Localización

Se ha realizado un proceso exhaustivo de estandarización del idioma de la interfaz de usuario (UI) al inglés, para asegurar la consistencia global de la aplicación.

*   **Estandarización**: Todos los textos visibles para el usuario (Alertas, Menús, Botones, Placeholders, Mensajes de Error) han sido unificados al inglés.
*   **Consistencia**: Se eliminaron discrepancias donde coexistían textos en español e inglés.
*   **Cobertura**:
    *   Pantallas de Chat y Perfil.
    *   Menús Contextuales (Edit/Delete).
    *   Alertas de Confirmación (Logout, Delete Chat/Message).
    *   Estados Vacíos y de Carga.
