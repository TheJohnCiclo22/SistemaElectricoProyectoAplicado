using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers
{
    [Route("api/avisos")]
    [ApiController]
    public class AvisosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AvisosController(AppDbContext context) => _context = context;

        [HttpGet("activos")]
        public async Task<IActionResult> GetAvisosActivos()
        {
            var avisos = await _context.Avisos
                .Where(a => a.Activo)
                .OrderByDescending(a => a.FechaPublicacion)
                .ToListAsync();

            return Ok(avisos);
        }
    }
}