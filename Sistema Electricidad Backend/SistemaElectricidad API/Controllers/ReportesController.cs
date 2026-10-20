using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers
{
    [Route("api/reportes")]
    [ApiController]
    public class ReportesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ReportesController(AppDbContext context) => _context = context;

        [HttpGet("suministro/{suministroId}")]
        public async Task<IActionResult> GetReportes(int suministroId)
        {
            var reportes = await _context.Reportes
                .Where(r => r.SuministroId == suministroId)
                .OrderByDescending(r => r.FechaCreacion)
                .ToListAsync();
            return Ok(reportes);
        }

        [HttpPost]
        public async Task<IActionResult> CrearReporte([FromBody] Reporte reporte)
        {
            reporte.FechaCreacion = DateTime.UtcNow;
            _context.Reportes.Add(reporte);
            await _context.SaveChangesAsync();
            return Ok(reporte);
        }
    }
}