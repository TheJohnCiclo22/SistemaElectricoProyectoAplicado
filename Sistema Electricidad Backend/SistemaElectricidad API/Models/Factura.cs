namespace SistemaElectricidad_API.Models
{
    public class Factura
    {
        public int Id { get; set; }
        public int SuministroId { get; set; }
        public Suministro? Suministro { get; set; }
        public string NumeroFactura { get; set; } = string.Empty;
        public decimal Monto { get; set; }
        public DateTime FechaEmision { get; set; }
        public DateTime FechaVencimiento { get; set; }
        public string Estado { get; set; } = "Pendiente"; 
    }

    
}
