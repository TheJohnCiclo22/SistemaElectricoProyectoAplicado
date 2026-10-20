namespace SistemaElectricidad_API.Models
{
   
    public class Aviso
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Mensaje { get; set; } = string.Empty;
        public string Tipo { get; set; } = "Informativo"; 
        public string SectorAfectado { get; set; } = "General";
        public DateTime FechaPublicacion { get; set; } = DateTime.UtcNow;
        public bool Activo { get; set; } = true;
    }
}
