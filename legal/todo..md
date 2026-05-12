# Decisiones a tomar

Puntos que no se pueden resolver solo con redacción — requieren una postura de negocio o legal.

D1. ¿Cómo se recoge la autorización bajo Ley 1581?

La ley exige autorización previa, expresa e informada. Actualmente la app autentica via Google OAuth — no hay un paso donde el usuario acepte explícitamente la política de tratamiento de datos.

Opciones:

A) Añadir un checkbox en el primer login ("He leído y acepto la Política de Privacidad") — requiere desarrollo UI.
B) Argumentar que la aceptación de los ToS cubre la autorización, con lenguaje reforzado en ambos documentos — riesgoso ante la SIC.
C) Combinación: mejorar el texto de la pantalla de onboarding existente (ya hay una para nuevos usuarios) para que incluya el enlace y aceptación explícita.

La opción C es la de menor fricción de desarrollo y la más sostenible.

D2. ¿Se registran las bases de datos en el RNBD de la SIC?

Decreto 1074/2015 exige inscripción. La SIC ha tenido el RNBD en modo irregular (formularios desactivados intermitentemente), pero la obligación legal no ha sido derogada. Decisión: ¿se registra preventivamente cuando el formulario esté activo, o se documenta internamente que se intentó y no fue posible?

D3. ¿Qué postura toma Lulo Inc. sobre los derechos del contenido generado por IA?

Bajo la Ley 23/1982, el contenido generado íntegramente por IA no tiene titular claro. La sección 7 del ToS afirma que Lulo Inc. retiene "todos los derechos" sobre las historias generadas, lo cual es una posición agresiva pero cuestionable. La alternativa es declarar que las historias son contenido funcional del servicio, sin reclamar derechos de autor específicos. Esto tiene implicaciones si en el futuro se usan historias para showcase o marketing.

D4. ¿Cuánto tiempo se retienen los datos de una cuenta eliminada?

La política actual dice "periodo adicional cuando sea necesario" — vago. Decidir un plazo concreto (p.ej. 90 días para seguridad/fraude, 1 año para disputas legales) y reflejarlo en el documento.


# Deuda técnica legal (requiere desarrollo)

Aspectos que necesitan cambios en la app, no solo en los documentos.

DT1. Mecanismo de autorización en el flujo de registro

Independiente de la decisión D1, si se opta por un checkbox explícito, requiere modificar el flujo de onboarding (pantalla que ya existe en la app) para incluir aceptación documentada y fecha de aceptación almacenada en la BD. Sin esto, ante un reclamo ante la SIC, Lulo Inc. no puede probar que el usuario autorizó el tratamiento.

DT2. Eliminación de cuenta desde la app

La sección 14 de la política y la sección 16 del ToS hacen referencia a "la opción disponible dentro de la aplicación, si existe" — actualmente no existe. El Art. 8(e) de la Ley 1581 reconoce el derecho a la supresión. Hoy solo es posible por email. Es deuda técnica menor pero real.

DT3. Exportación de datos personales (distinta de exportar historias)

El derecho de acceso (Art. 8(a) Ley 1581) implica que el usuario puede solicitar una copia de sus datos personales: nombre, email, teléfono, keywords usadas, calificaciones, feedback escrito. Actualmente no hay mecanismo en la app para esto. Se puede resolver inicialmente por email (como DT2), pero a medida que crezca la base de usuarios, un endpoint o pantalla de "Descargar mis datos" se vuelve necesario.

DT4. Gestión de consentimiento de cookies no esenciales

La app usa cookies de sesión (esenciales) y potencialmente herramientas de analítica. Si se integra analítica de terceros (p.ej. Vercel Analytics, Sentry), técnicamente se requiere consentimiento para las cookies no esenciales. Hoy la política menciona cookies de forma genérica pero no hay banner de consentimiento. No es urgente con el volumen actual, pero escala con el crecimiento.

DT5. Cobertura legal para Fases 7 y 8 (cuando se desarrollen)

- Fase 7 (Showcase): Las historias de showcase necesitan una cláusula de licencia diferente — contenido propio de la plataforma o licenciado. Si se muestran historias de usuarios reales (anonimizadas), requiere autorización expresa.

- Fase 8 (Puntos/Recompensas): Un sistema de puntos canjeables se aproxima a moneda virtual. Ley 1480 aplica con fuerza: caducidad, condiciones de canje, devoluciones. Requiere una sección nueva en los ToS antes de lanzar.