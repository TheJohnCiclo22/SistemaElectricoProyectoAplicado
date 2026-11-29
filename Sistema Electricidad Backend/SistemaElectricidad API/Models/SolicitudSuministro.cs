namespace SistemaElectricidad_API.Models;

public class SolicitudSuministro
{
    public int Id { get; set; }
    public string NombreCompleto { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Direccion { get; set; } = string.Empty;

    public string SectorNombre { get; set; } = string.Empty;
    public string? SectorMunicipio { get; set; }
    public string? SectorProvincia { get; set; }
    public string SectorNombreCompleto { get; set; } = string.Empty;
    public double? SectorLatitud { get; set; }
    public double? SectorLongitud { get; set; }

    public string Estado { get; set; } = "Pendiente"; // Pendiente, Aprobada, Rechazada
    public DateTime FechaSolicitud { get; set; } = DateTime.UtcNow;
    public DateTime? FechaResolucion { get; set; }

    public int? ResueltoPorId { get; set; }
    public Usuario? ResueltoPor { get; set; }

    public string? MotivoRechazo { get; set; }

    public int? SuministroId { get; set; }
    public Suministro? Suministro { get; set; }
}