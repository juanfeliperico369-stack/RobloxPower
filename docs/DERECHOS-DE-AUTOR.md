# Derechos de autor · registro, prueba y reclamos

> **No es asesoría legal.** Plantillas y pasos generales; confirma requisitos y costos vigentes en las entidades oficiales.

## 1. Qué está protegido y de quién es
- **Obra:** «Brazaletes del Poder» (incluye la antigua edición «Brazalete del Poder: Ánima», unida al juego en la 1.2.0): código fuente (`src/`, incluida la vista 3D `src/3d/` y el mundo 3D `src/mundo3d.js`; `tools/`, `roblox/`), historia, personajes, mundo de Ánima, diálogos, textos, diseño de juego, arte procedural, interfaz y documentación.
- **Titular:** el creador del proyecto (cuenta de GitHub `juanfeliperico369-stack`), quien concibió la idea, el mundo, los personajes, las reglas (torneo de 100, pérdida por puesto, brazaletes, zonas), la estética (derivada de su revista «Evolución Musical» y su juego «Doc Element») y dirigió cada versión.
- **Uso de IA:** el código y parte de los textos se produjeron con un asistente de IA **bajo la dirección, selección, corrección y aprobación del autor**. En Colombia el derecho de autor protege la creación humana; en EE. UU. la Oficina de Derechos de Autor exige **declarar** el material generado por IA y describir el aporte humano ([guía 2023](https://www.federalregister.gov/documents/2023/03/16/2023-05321/copyright-registration-guidance-works-containing-material-generated-by-artificial-intelligence), [informe 2025](https://www.Copyright.Gov/ai/ai_policy_guidance.pdf)). Declararlo con honestidad **protege** el registro; ocultarlo puede anularlo.
- **Lo que no es del autor:** las letras. Son versiones recortadas de fuentes libres (SIL OFL 1.1), con sus créditos en `src/fonts/LICENCIAS.txt`. Se pueden usar y vender dentro del juego; no se registran como propias.
- En Colombia los derechos nacen con la creación (no hace falta registro), pero **registrar da fecha cierta y prueba** ante disputas.

## 2. Registro en Colombia (Dirección Nacional de Derecho de Autor, DNDA)
1. Entra a **derechodeautor.gov.co** → *Registro en línea* (el trámite de registro ha sido gratuito y en línea; verifica en la página oficial).
2. Registra por separado (recomendado):
   - **Soporte lógico (software):** «Brazaletes del Poder — v0.9.0» y «Brazalete del Poder: Ánima — v1.1.0» (antes, v0.8.1 y 1.0.0; registra la versión más reciente: cada registro cubre lo que existía hasta ese día). El Decreto 1360 de 1989 regula este registro ([texto](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=10575)). Datos: solicitante, autor(es), productor, título, año de creación (2026), país (Colombia), descripción del programa y, como anexo, una copia del código o un extracto + el hash SHA-256 (ver §4).
   - **Obra literaria** (inédita o publicada): la Biblia del proyecto (`docs/BIBLIA.pdf`) con historia, personajes y mundo.
   - **Obra artística** (opcional): portada, íconos, arte de personajes.
3. Descripción sugerida del aporte humano: *«Idea, mundo, personajes, historia, reglas, estética y dirección creativa del autor; implementación de software realizada con asistencia de herramientas de IA bajo instrucciones, revisión, selección y aprobación del autor.»*
4. Guarda el certificado en PDF junto al archivo `docs/EVIDENCIA.md` de esa fecha.

## 3. Registro en EE. UU. (opcional, útil para reclamos en plataformas de EE. UU.)
- Formulario *Standard Application* en **copyright.gov** (eCO), tipo «Literary Work» (software) con depósito de código (primeras y últimas 25 páginas, se pueden ocultar secretos). Tasa aprox. 45–65 USD.
- En «Material excluded» declara: *«Portions of source code and text generated with AI assistance»*; en «New material included»: *«Selection, coordination and arrangement, story, characters, game design, and human-authored modifications»*.

## 4. Prueba de autoría y fecha (ya preparada)
- **Historial de Git** con fechas desde el 4-nov-2026 (cada commit tiene su huella y fecha en GitHub).
- **`docs/EVIDENCIA.md`**: huellas SHA-256 de cada archivo del juego, de los HTML publicados y de los APK, más la lista de commits. Se regenera con `node tools/evidencia.js`.
- **Releases** de GitHub con fecha y archivos (APK, AAB, web).
- Recomendado: enviar `docs/EVIDENCIA.md` a tu propio correo y/o sellarlo con un servicio de sello de tiempo (por ejemplo OpenTimestamps) en cada versión importante.

## 5. Cómo reclamar si alguien copia el juego
1. **Reúne pruebas:** capturas, enlaces, fechas, comparación con tu código o historia (los nombres de personajes, diálogos y textos únicos son la mejor prueba).
2. **Pide el retiro en la plataforma:**
   - **GitHub / sitios en EE. UU.:** aviso DMCA (plantilla abajo) en `github.com/contact/dmca`.
   - **Roblox:** formulario de reclamo de propiedad intelectual de Roblox (DMCA) desde su sitio de ayuda; indica la URL de la experiencia copiada.
   - **Google Play:** formulario legal «Copyright infringement» del Centro de Ayuda de Google.
3. **Si persiste:** carta de requerimiento y, en Colombia, acción ante la DNDA (conciliación) o la Superintendencia/juez competente con abogado.

### Plantilla de aviso (DMCA / reclamo de derechos de autor)
```
Asunto: Aviso de infracción de derechos de autor — «Brazaletes del Poder»

Soy el titular de los derechos de autor del videojuego «Brazaletes del Poder» (y su edición
«Brazalete del Poder: Ánima»), publicado desde noviembre de 2026 en
https://github.com/juanfeliperico369-stack/RobloxPower y https://juanfeliperico369-stack.github.io/RobloxPower/
[Registro DNDA n.º ______ si existe].

El contenido infractor está en: [URL(s) exactas]
Copia: [código / historia / personajes / textos / arte] — por ejemplo [describir coincidencias].

Declaro de buena fe que el uso descrito no está autorizado por el titular, su agente ni la ley.
Declaro, bajo pena de perjurio, que la información de este aviso es exacta y que soy el titular
(o estoy autorizado para actuar en su nombre).

Nombre completo: ______   Documento: ______
Dirección: ______   Teléfono: ______   Correo: ______
Firma: ______   Fecha: ______
```

## 6. Declaración de autoría (para firmar; NO publicar con datos personales)
```
Yo, ______________________ (nombre completo), identificado con ______ n.º __________,
declaro ser el autor y titular de la obra «Brazaletes del Poder» y de su edición
«Brazalete del Poder: Ánima», creadas a partir de noviembre de 2026, incluyendo su idea,
mundo, personajes, historia, reglas de juego, estética y dirección creativa. El software fue
implementado con asistencia de herramientas de inteligencia artificial bajo mis instrucciones,
revisión, selección y aprobación. Las huellas SHA-256 del archivo EVIDENCIA.md de fecha ______
identifican la versión registrada.
Firma: ____________   Ciudad y fecha: ____________
```
