namespace SistemaElectricidad_API.Models;

// Incidencia o avería reportada por un cliente sobre uno de sus suministros
public class Reporte
{
    public int Id { get; set; }
    public int SuministroId { get; set; }
    public Suministro? Suministro { get; set; }

    public string Tipo { get; set; } = "Averia"; // Averia, SinServicio, FluctuacionVoltaje, Otro
    public string Descripcion { get; set; } = string.Empty;

    // Recibido, EnRevision, Asignado, EnAtencion, Resuelto, Cerrado
    public string Estado { get; set; } = "Recibido";
    public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;
    public DateTime? FechaActualizacion { get; set; }
    public string? ImagenUrl { get; set; } // Ej: "/uploads/reportes/3f8a9c2e.webp"

    public string? NotaSeguimiento { get; set; }
}