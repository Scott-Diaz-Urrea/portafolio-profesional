# Agenda, correos y clientes

Este código corre en tu cuenta de Google. No usa servidores ni claves dentro de la página.

**Qué hace:** muestra tus horas libres, crea la reunión con Google Meet, envía la confirmación, recuerda el día anterior, manda la cotización por correo, anota a cada persona en una planilla y te envía un informe a las 8.

## Instalarlo (una sola vez)

1. Entra a https://script.google.com con la cuenta que quieres usar para los clientes y crea un proyecto.
2. En la configuración del proyecto, marca «Mostrar el archivo de manifiesto appsscript.json».
3. Pega `Codigo.gs` y `appsscript.json` de esta carpeta, reemplazando lo que venga.
4. Revisa `CONF.horario`: son los bloques en que aceptas reuniones.
5. Guarda. La planilla y los avisos automáticos se crean solos en la primera visita.
6. Implementar > Nueva implementación > Aplicación web. Ejecutar como: tú. Acceso: cualquier persona. Google pedirá permiso para tu calendario, planillas y correo, con un aviso de app no verificada, porque la app es tuya.
7. Copia la dirección que termina en `/exec` y ponla en `AGENDA`, dentro de `agenda.js`.

Si cambias el código, crea una versión nueva en Implementar > Administrar implementaciones; la dirección se mantiene.

## Cuida estos puntos

- Los precios están aquí y en `index.html`: cámbialos en los dos lados.
- Google limita los correos diarios de cada cuenta. El código acepta hasta 25 solicitudes al día.
- La planilla tiene datos personales: no la compartas con enlace público.
