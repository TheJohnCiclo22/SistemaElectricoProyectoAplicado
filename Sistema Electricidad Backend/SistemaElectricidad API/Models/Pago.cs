namespace SistemaElectricidad_API.Models;

// Pago asociado a una factura. En esta versión es simulado (EsSimulado = true)
public class Pago
{
    public int Id { get; set; }
    public int FacturaId { get; set; }
    public Factura? Factura { get; set; }

    public decimal Monto { get; set; }
    public string Metodo { get; set; } = "Tarjeta"; // Tarjeta, Transferencia
    public string Estado { get; set; } = "Aprobado"; // Aprobado, Rechazado
    public string Referencia { get; set; } = Guid.NewGuid().ToString("N")[..12].ToUpper();
    public bool EsSimulado { get; set; } = true;
    public DateTime FechaPago { get; set; } = DateTime.UtcNow;
}