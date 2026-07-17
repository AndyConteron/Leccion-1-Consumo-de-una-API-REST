# Consumo de una API REST con JSONPlaceholder

Aplicación web sencilla (HTML + CSS + TypeScript, compilado a JavaScript) que consume la API pública [JSONPlaceholder](https://jsonplaceholder.typicode.com) usando el recurso `/posts`.

## Estructura del proyecto

```
LECCION 1 API REST/
├── index.html        # Interfaz: formularios y botones para cada operación
├── index.ts           # Código fuente en TypeScript (tipado, interfaces)
├── index.js            # JavaScript generado por el compilador (no editar a mano)
├── styles.css
├── Dockerfile
├── .dockerignore
└── README.md
```

El código se escribe en **TypeScript** (`index.ts`) y el compilador `tsc` genera el JavaScript que realmente ejecuta el navegador (`index.js`). `index.html` referencia directamente `index.js` y `styles.css`.

## Cómo ejecutar el proyecto (con Docker)

El proyecto se distribuye como imagen de Docker. El propio `Dockerfile` compila el TypeScript (etapa `node`) y sirve los archivos estáticos resultantes con Nginx (etapa `nginx`), así que no hace falta instalar Node ni TypeScript en la máquina local.

**1. Construir la imagen:**
```bash
docker build -t emeth17/leccion1-api-rest:latest .
```

**2. Ejecutar el contenedor:**
```bash
docker run -d -p 8080:80 --name leccion1-api-rest emeth17/leccion1-api-rest:latest
```

**3. Abrir en el navegador:**
```
http://localhost:8080
```

**4. Detener y eliminar el contenedor (cuando ya no se necesite):**
```bash
docker stop leccion1-api-rest
docker rm leccion1-api-rest
```

Los pasos completos para publicar la imagen en Docker Hub están en la sección [Publicar la imagen en Docker Hub](#publicar-la-imagen-en-docker-hub).

## Funcionalidades implementadas

| # | Operación | Método HTTP | Endpoint |
|---|-----------|-------------|----------|
| 1 | Listar todas las publicaciones | GET | `/posts` |
| 2 | Consultar publicación por ID | GET | `/posts/:id` |
| 3 | Filtrar publicaciones por usuario | GET | `/posts?userId=X` |
| 4 | Crear publicación | POST | `/posts` |
| 5 | Actualizar título | PATCH | `/posts/:id` |
| 6 | Eliminar publicación (simulado) | DELETE | `/posts/:id` |

Cada publicación se muestra con: **ID**, **userId**, **título** y **contenido (body)**.

Los errores de red o respuestas HTTP no exitosas (`response.ok === false`) se capturan con `try/catch` y se muestran mediante un aviso emergente (toast) en la parte inferior de la pantalla, sin detener la aplicación. El mismo mecanismo se usa para confirmar cuándo una operación se realizó con éxito.

## Explicación de los métodos HTTP utilizados

**GET**
Solicita datos al servidor sin modificarlos. Se usa para listar todas las publicaciones, consultar una por ID y filtrar por `userId` mediante query params. Es un método seguro e idempotente: repetirlo no genera efectos secundarios.

**POST**
Envía datos al servidor para crear un nuevo recurso. El cuerpo de la solicitud (en formato JSON) contiene los datos de la nueva publicación. No es idempotente: cada solicitud crea (o, en este caso simulado, "crearía") un nuevo registro.

**PATCH**
Modifica parcialmente un recurso existente, enviando solo los campos que cambian (en este caso, únicamente `title`). Se diferencia de `PUT`, que reemplazaría el recurso completo.

**DELETE**
Solicita la eliminación de un recurso identificado por su ID. En JSONPlaceholder esta operación es simulada: el servidor responde como si el recurso se hubiera eliminado, pero no se elimina ningún dato real.

## Nota sobre JSONPlaceholder

JSONPlaceholder es una API falsa (*fake REST API*) pensada para pruebas y prototipos. Las operaciones `POST`, `PATCH` y `DELETE` responden con un código de éxito y devuelven el objeto correspondiente, pero **no persisten los cambios** en el servidor: si se vuelve a hacer `GET`, los datos originales siguen intactos.

## Publicar la imagen en Docker Hub

Usuario de Docker Hub: **emeth17**

**1. Iniciar sesión en Docker Hub desde la terminal:**
```bash
docker login
```
Pide el usuario (`emeth17`) y la contraseña (o un access token generado desde Docker Hub → *Account Settings* → *Security*).

**2. Construir la imagen con el tag correcto** (debe empezar con `usuario/nombre-imagen`):
```bash
docker build -t emeth17/leccion1-api-rest:latest .
```

**3. (Opcional) Verificar que la imagen se creó:**
```bash
docker images
```

**4. Subir (push) la imagen a Docker Hub:**
```bash
docker push emeth17/leccion1-api-rest:latest
```

**5. Verificar en la web:**
Entrar a `https://hub.docker.com/r/emeth17/leccion1-api-rest` y confirmar que la imagen aparece publicada.

**6. Probar que la imagen publicada funciona** (descargándola como lo haría otra persona):
```bash
docker pull emeth17/leccion1-api-rest:latest
docker run -d -p 8080:80 emeth17/leccion1-api-rest:latest
```
Luego abrir `http://localhost:8080`.

> Si se hacen cambios en `index.ts`, `index.html` o `styles.css`, hay que repetir los pasos 2 y 4 (`build` y `push`) para actualizar la imagen en Docker Hub. Se recomienda además incrementar el tag de versión, por ejemplo `emeth17/leccion1-api-rest:v1.1`, en lugar de sobrescribir siempre `latest`.

## Capturas de pantalla

*(Agregar aquí las capturas de cada operación: listar, consultar por ID, filtrar por usuario, crear, actualizar y eliminar, mostrando tanto la interfaz como el aviso emergente que confirma el resultado de cada solicitud.)*