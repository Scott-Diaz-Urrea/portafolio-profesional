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

Si cambias el código: pégalo, guarda y usa Implementar > Administrar implementaciones > lápiz > Nueva versión. La dirección se mantiene.

## Enviar una propuesta

1. En la pestaña «Clientes», cambia el Estado de la persona a «Preparar propuesta». Aparece un borrador en la pestaña «Propuestas».
2. Completa la fila. En «Incluye» y «No incluye» va una idea por línea (`Alt+Enter`). «Valor total» es el valor final, con impuestos.
3. Elige «Ver antes» en Estado: en la columna Enlace queda una vista previa solo para ti.
4. Elige «Enviar». Le llega el correo a tu cliente, que puede aceptar o preguntar.

- La columna Aviso te dice si falta algo.
- El cliente ve una copia fija de lo enviado. Si cambias la fila, vuelve a elegir «Enviar» para mandar la versión nueva.
- «Anulada» desactiva el enlace. Una propuesta aceptada ya no cambia.
- No cambies el nombre ni el orden de las columnas, ni el nombre de las pestañas.

## Cuida estos puntos

- Los precios están aquí y en `index.html`: cámbialos en los dos lados.
- Google limita los correos diarios de cada cuenta. El código acepta hasta 25 solicitudes al día.
- La planilla tiene datos personales: no la compartas con enlace público.
