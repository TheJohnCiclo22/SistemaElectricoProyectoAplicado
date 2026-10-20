namespace SistemaElectricidad_API.Models
{
    public class Usuario
    {

        public int Id { get; set; }
        public string NombreCompleto { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Rol { get; set; } = "Cliente"; // Cliente, Administrador, Agente
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

        public List<Suministro> Suministros { get; set; } = new();


    }
}
