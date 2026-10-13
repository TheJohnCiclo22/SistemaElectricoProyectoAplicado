namespace SistemaElectricidad_API.Models
{
    public class Factura
    {
        public int Id { get; set; }
        public string NumeroContrato { get; set; } = string.Empty;
        public decimal Monto { get; set; }
        public decimal ConsumoKwh { get; set; }
        public bool EstaPagada { get; set; }
        public DateTime FechaVencimiento { get; set; }

    }
}
