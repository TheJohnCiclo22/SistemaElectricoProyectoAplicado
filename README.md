# Lumora — Portal de Gestión Eléctrica

Sistema web full-stack para la gestión de suministros eléctricos, facturación, historial de consumo, reportes de averías y administración operativa.

## Tecnologías
- **Backend:** ASP.NET Core 10 Web API, Entity Framework Core, SQL Server / LocalDB, autenticación JWT.
- **Frontend:** React 18, Vite, React Router, Axios.

## Requisitos previos
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js](https://nodejs.org/) (v18 o superior)
- SQL Server Express o SQL Server LocalDB

## Cómo ejecutar el proyecto

### 1. Backend (API)
1. Abrir la solución en `Sistema Electricidad Backend/` desde Visual Studio (perfil `https`) o navegar por terminal hasta la carpeta donde se encuentra el archivo `.csproj`.
2. Verificar la cadena de conexión `DefaultConnection` en `appsettings.json` (configurada por defecto para `(localdb)\mssqllocaldb` con la base de datos `LumoraEnergy`).
3. Ejecutar la API:
   ```bash
   dotnet run --launch-profile https
   ```
   *Al iniciar por primera vez, el sistema aplica automáticamente las migraciones pendientes y carga los datos iniciales mediante `DbSeeder`.*

### 2. Frontend (Portal Web)
1. Abrir una terminal en la carpeta del frontend.
2. Instalar dependencias y levantar el servidor de desarrollo:
   ```bash
   npm install
   npm run dev
   ```
3. Abrir en el navegador la URL indicada por Vite (por defecto `http://localhost:5173`).

## Credenciales de prueba precargadas

| Rol | Correo electrónico | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin@lumora.com` | `Admin123!` |
| **Cliente** | `maria.perez@correo.com` | `Cliente123!` |
