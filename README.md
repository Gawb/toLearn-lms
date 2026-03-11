# Proyecto toLearn (LMS)

Esta documentación describe la plataforma de sistema de gestión de aprendizaje (LMS) **toLearn**, abarcando su funcionalidad a nivel de usuario, su arquitectura técnica y el modelo C4 de sus componentes.

## 1. Visión General del Proyecto (Nivel Usuario)
**toLearn** es una plataforma de educación en línea diseñada para conectar instructores y estudiantes. El sistema permite la creación, distribución y evaluación de contenido educativo de manera estructurada.

### Roles y Capacidades
La plataforma distingue a sus usuarios a través de cinco roles principales:
*   **Estudiante (STUDENT):** Es el consumidor principal. Puede explorar el catálogo de cursos, inscribirse, visualizar lecciones (videos, textos) y realizar evaluaciones para medir su aprendizaje. Su progreso es rastreado módulo a módulo.
*   **Profesor (TEACHER):** Es el creador de contenido. Tiene la capacidad de crear cursos, estructurarlos en módulos y lecciones, y definir preguntas de evaluación (Quizzes). 
*   **Revisor (REVIEWER):** Actor intermedio encargado del control de calidad. Revisa los cursos en estado `PENDING_REVIEW` y determina si cumplen los estándares para ser publicados (`PUBLISHED`) o rechazados (`REJECTED`).
*   **Editor (COURSE_EDITOR):** Un perfil con permisos delegados para ayudar a modificar y estructurar el contenido de un curso específico sin ser el autor original.
*   **Administrador (ADMIN):** Tiene control total sobre el sistema. Gestiona usuarios, asigna roles, y supervisa la operativa general de la plataforma.

### Flujo Principal (User Journey)
1. Un **Profesor** redacta un borrador de curso (`DRAFT`), añade módulos, lecciones ricas en contenido y evaluaciones.
2. Al terminar, el Profesor envía el curso a revisión (`PENDING_REVIEW`).
3. Un **Revisor** analiza el contenido y lo aprueba (`PUBLISHED`).
4. Los **Estudiantes** ven el curso en el catálogo, se inscriben (`ACTIVE`) y consumen las lecciones.
5. Al finalizar cada módulo, el estudiante rinde una evaluación. Si aprueba el umbral definido, su progreso avanza.
6. Al completar el curso, su inscripción pasa a estado `COMPLETED`.

---

## 2. Visión General del Proyecto (Nivel Técnico)
El sistema está construido siguiendo buenas prácticas de separación de responsabilidades, utilizando una arquitectura Cliente-Servidor.

### Tecnologías Principales (Tech Stack)
*   **Frontend (Cliente Web SPA):**
    *   **Core:** React 19, TypeScript, Vite.
    *   **Estilos:** Tailwind CSS, PostCSS.
    *   **Estado y Fetching:** TanStack Query (React Query) para caché y sincronización con el backend; Context API para estados globales.
    *   **Routing:** React Router DOM (v7).
    *   **Iconografía:** Lucide React.
*   **Backend (API RESTful):**
    *   **Core:** NestJS 11, TypeScript, Node.js.
    *   **Autenticación:** Passport.js con JWT (JSON Web Tokens) y copias encriptadas con bcrypt.
    *   **Validación:** Class-validator y class-transformer (para DTOs).
    *   **Seguridad:** Helmet.
*   **Base de Datos y Capa de Datos:**
    *   **Motor:** PostgreSQL.
    *   **ORM:** Prisma Client (v6.19), que provee tipado estricto extremo-a-extremo.

### Principios Arquitectónicos
*   **Autenticación Stateless:** Se utiliza JWT. El token se emite en el login y el frontend lo envía en la cabecera `Authorization: Bearer <token>` en cada petición privada.
*   **RBAC (Role-Based Access Control):** NestJS implementa `Guards` que verifican que el nivel de privilegio del JWT coincida con el requerido por el endpoint.
*   **Modularidad (NestJS Modules):** El backend está separado conceptualmente en dominios (Users, Courses, Modules, Lessons, Evaluations).
*   **Relaciones Creadas por Prisma:** La base de datos es altamente relacional. Se utilizan mecanismos de `Cascade delete` para mantener la integridad referencial (ej: si se borra un curso, se borran sus módulos, lecciones e inscripciones).

---

## 3. Modelo C4 de Arquitectura
Muestra el sistema "toLearn" en su entorno, los usuarios (actores) que interactúan con él y sus responsabilidades principales.

```mermaid
C4Context
    title Diagrama de Contexto del Sistema - toLearn LMS

    %% Actores
    Person(student, "Estudiante (Student)", "Usuario que se inscribe, consume contenido y realiza evaluaciones.")
    Person(teacher, "Profesor (Teacher)", "Creador de contenido, gestiona cursos, módulos y lecciones.")
    Person(admin, "Administrador (Admin)", "Gestiona usuarios, roles y métricas globales.")
    Person(reviewer, "Revisor (Reviewer)", "Revisa cursos según el flujo de aprobación.")

    %% Sistema
    System(lms, "toLearn LMS", "Plataforma de gestión de aprendizaje en línea que entrega contenido educativo y mide el progreso.")

    %% Relaciones
    Rel(student, lms, "Busca cursos, se inscribe y aprende", "HTTPS")
    Rel(teacher, lms, "Crea y publica cursos", "HTTPS")
    Rel(admin, lms, "Administra la plataforma de forma general", "HTTPS")
    Rel(reviewer, lms, "Revisa y aprueba cursos", "HTTPS")

    UpdateElementStyle(lms, $fontColor="white", $bgColor="#1168bd", $borderColor="#0b4884")
```

---

## Nivel 2: Diagrama de Contenedores (Container)
Hace un "zoom" dentro del sistema toLearn LMS, mostrando los contenedores de software que componen el sistema (Frontend, Backend, Base de Datos).

```mermaid
C4Container
    title Diagrama de Contenedores - toLearn LMS

    %% Actores
    Person(user, "Usuario (Todos los roles)", "Interactúa con la interfaz web de toLearn.")

    %% Contenedores
    System_Boundary(c1, "toLearn LMS System") {
        Container(spa, "Aplicación Web (SPA)", "React, Tailwind, Vite", "Provee toda la funcionalidad de la plataforma vía el navegador (Dashboards, Creador de Cursos, Visor de Lecciones).")
        Container(api, "API Application", "NestJS, TypeScript", "Provee la lógica de negocio y los endpoints de la API (REST). Gestiona la seguridad vía JWT.")
        ContainerDb(database, "Base de Datos", "PostgreSQL", "Almacena datos de usuarios, cursos, progreso, roles y evaluaciones.")
    }

    %% Relaciones
    Rel(user, spa, "Visita y opera", "HTTPS/Navegador")
    Rel(spa, api, "Realiza llamadas a la API", "JSON/HTTPS")
    Rel(api, database, "Lee y escribe en", "Prisma/TCP")

    UpdateElementStyle(spa, $bgColor="#438dd5", $fontColor="white")
    UpdateElementStyle(api, $bgColor="#438dd5", $fontColor="white")
    UpdateElementStyle(database, $bgColor="#2f6291", $fontColor="white", $sprite="msql_server")
```

---

## Nivel 3: Diagrama de Componentes (Component) - Backend API
Detalla los componentes principales dentro del contenedor de la API (NestJS).

```mermaid
C4Component
    title Diagrama de Componentes - Backend API (NestJS)

    Container(spa, "Aplicación Web (SPA)", "React", "Frontend de la aplicación.")
    
    Container_Boundary(api, "API Application") {
        Component(auth_ctrl, "Controlador Autenticación", "NestJS Controller", "Maneja login y emite JWT.")
        Component(auth_guard, "JWT Guards / RBAC", "NestJS Guards", "Valida el token y asegura control de acceso por roles.")
        
        Component(courses_svc, "Servicios de Cursos", "NestJS Service", "Lógica para crear, listar y publicar cursos (módulos y lecciones).")
        Component(users_svc, "Servicios de Usuario", "NestJS Service", "Gestión de perfiles, roles (Admin, Teacher, Rol de Revisor, etc.) y asignaciones.")
        Component(enrollment_svc, "Servicios de Inscripción", "NestJS Service", "Gestiona la inscripción del estudiante a un curso y el rastreo de su progreso.")
        Component(evaluation_svc, "Servicios de Evaluación", "NestJS Service", "Confección de tests, respuestas y cálculo de puntajes (EvaluationResults).")
        
        Component(prisma, "Capa de Datos (PrismaClient)", "Prisma", "Abstracción ORM para operaciones sobre PostgreSQL.")
    }
    
    ContainerDb(db, "Base de Datos", "PostgreSQL", "Almacena los registros.")

    %% Flujos
    Rel(spa, auth_ctrl, "POST /login", "JSON/HTTPS")
    Rel(spa, auth_guard, "Peticiones Authenticated", "Header JWT")
    
    Rel(auth_guard, users_svc, "Resuelve contexto del usuario")
    Rel(auth_guard, courses_svc, "Permite operaciones de cursos")
    Rel(auth_guard, enrollment_svc, "Permite registrar progreso")
    Rel(auth_guard, evaluation_svc, "Gestión de puntajes")

    Rel(courses_svc, prisma, "CRUD Cursos, Módulos, Lecciones")
    Rel(users_svc, prisma, "CRUD Usuarios")
    Rel(enrollment_svc, prisma, "Lee/Escribe Inscripciones, LessonProgress")
    Rel(evaluation_svc, prisma, "CRUD Evaluaciones y Resultados")

    Rel(prisma, db, "Consultas SQL", "TCP")
```

---

## Nivel 4: Diagrama de Código (Modelo de Datos)
En lugar de clases, para sistemas basados en API es mucho más valioso representar el Diagrama Entidad-Relación de los modelos prisma.

```mermaid
erDiagram
    User ||--o{ Course : "author (Crea)"
    User ||--o{ Enrollment : "students (Se inscribe)"
    User ||--o{ LessonProgress : "completa"
    User ||--o{ EvaluationResult : "realiza"
    User ||--o{ CourseReviewer : "revisa"

    Course ||--o{ Module : "contiene"
    Course ||--o{ Enrollment : "posee"
    Course ||--o{ CourseReviewer : "asignado a"
    Course ||--o{ CourseEditor : "editado por"

    Module ||--o| Evaluation : "tiene 0 o 1"
    Module ||--o{ Lesson : "posee multiples"

    Lesson ||--o{ LessonProgress : "estado rastreado"

    Evaluation ||--o{ Question : "evalúa con"
    Evaluation ||--o{ EvaluationResult : "obtiene"

    Question ||--o{ Answer : "opciones de"

    %% Atributos clave
    User {
        String id PK
        String email
        Role role
        Int points
    }
    Course {
        String id PK
        String title
        CourseStatus status
    }
    Enrollment {
        String id PK
        EnrollmentStatus status
        Int progress
    }
    Lesson {
        String id PK
        String resourceType
    }
```
