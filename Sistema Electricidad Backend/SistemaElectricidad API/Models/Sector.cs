namespace SistemaElectricidad_API.Models
{
    public class Sector
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;          // Ej: "Barrio La Altagracia"
        public string? Municipio { get; set; }                      // Ej: "Cotuí"
        public string? Provincia { get; set; }                      // Ej: "Sánchez Ramírez"
        public string NombreCompleto { get; set; } = string.Empty;  // Ej: "Barrio La Altagracia, Cotuí, Sánchez Ramírez"
        public double? Latitud { get; set; }
        public double? Longitud { get; set; }
        public DateTime FechaRegistro { get; set; } = DateTime.UtcNow;

        public ICollection<Suministro> Suministros { get; set; } = new List<Suministro>();
    }
}
