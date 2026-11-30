namespace SistemaElectricidad_API.Models;

public class RegistroActividad
{
    public int Id { get; set; }
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    public string Modulo { get; set; } = string.Empty; // Solicitudes, Reportes, Avisos, Suministros, Usuarios
    public string Accion { get; set; } = string.Empty;
    public string Detalle { get; set; } = string.Empty;
    public int? EntidadId { get; set; }
    public DateTime FechaUtc { get; set; } = DateTime.UtcNow;
}