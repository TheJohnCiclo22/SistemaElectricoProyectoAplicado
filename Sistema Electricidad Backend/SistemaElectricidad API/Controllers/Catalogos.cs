namespace SistemaElectricidad_API.Controllers;

// Listas de valores permitidos. Un solo lugar para sectores, tipos, roles y estados.
public static class Catalogos
{
    public static readonly string[] Sectores = { "Sector Centro", "Sector Norte", "Sector Sur" };

    public static readonly string[] TiposAviso = { "Informativo", "Mantenimiento", "Interrupcion", "Facturacion" };

    public static readonly string[] EstadosSolicitud = { "Pendiente", "Aprobada", "Rechazada" };

    public static readonly string[] TiposReporte =
        { "Averia", "SinServicio", "FluctuacionVoltaje", "MedidorDañado", "Otro" };

    // El visitante no es un rol: es quien no ha iniciado sesión
    public static readonly string[] Roles = { "Cliente", "Empleado", "Administrador" };

    // Estados a los que puede pasar un reporte desde cada estado
    public static readonly Dictionary<string, string[]> TransicionesReporte = new()
    {
        ["Recibido"] = new[] { "EnRevision", "Cerrado" },
        ["EnRevision"] = new[] { "Asignado", "Resuelto", "Cerrado" },
        ["Asignado"] = new[] { "EnAtencion", "Resuelto" },
        ["EnAtencion"] = new[] { "Resuelto" },
        ["Resuelto"] = new[] { "Cerrado", "EnAtencion" },
        ["Cerrado"] = Array.Empty<string>()
    };
}
