using Microsoft.AspNetCore.Mvc;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FacturasController : ControllerBase
    {
        // GET: 
        [HttpGet]
        public IActionResult ObtenerFacturas()
        {
            var facturasPrueba = new List<Factura>
            {
                new Factura { Id = 1, NumeroContrato = "CNT-1001", Monto = 1250.50m, ConsumoKwh = 180.5m, EstaPagada = false, FechaVencimiento = DateTime.Now.AddDays(5) },
                new Factura { Id = 2, NumeroContrato = "CNT-1002", Monto = 890.00m, ConsumoKwh = 120.0m, EstaPagada = true, FechaVencimiento = DateTime.Now.AddDays(-10) }
            };

            return Ok(facturasPrueba);
        }
    }
}