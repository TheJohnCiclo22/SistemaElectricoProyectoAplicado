namespace SistemaElectricidad_API.Models
{
    public class Suministro
    {
        public int Id { get; set; }
        public string NumeroContrato { get; set; } = string.Empty;
        public string Direccion { get; set; } = string.Empty;

        public bool Activo { get; set; } = true;
        public DateTime? FechaInactivacion { get; set; }
        public string? MotivoInactivacion { get; set; }

        public int SectorId { get; set; }
        public Sector Sector { get; set; } = null!;
       
        public int UsuarioId { get; set; }
        public Usuario? Usuario { get; set; }

        public List<Factura> Facturas { get; set; } = new();
        public List<ConsumoMensual> Consumos { get; set; } = new();
    }
}
