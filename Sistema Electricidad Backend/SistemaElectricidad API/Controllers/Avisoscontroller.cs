using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AvisosController : ControllerBase
{
    private readonly AppDbContext _context;

    public AvisosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/avisos?sector=Sector Norte&tipo=Mantenimiento&soloActivos=true
    // Si se indica un sector, también se incluyen los avisos generales
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AvisoDto>>> ObtenerAvisos(
        [FromQuery] string? sector,
        [FromQuery] string? tipo,
        [FromQuery] bool soloActivos = true)
    {
        var query = _context.Avisos.AsNoTracking().AsQueryable();

        if (soloActivos)
            query = query.Where(a => a.Activo);

        if (!string.IsNullOrWhiteSpace(sector))
            query = query.Where(a => a.SectorAfectado == sector || a.SectorAfectado == "General");

        if (!string.IsNullOrWhiteSpace(tipo))
            query = query.Where(a => a.Tipo == tipo);

        var avisos = await query
            .OrderByDescending(a => a.FechaPublicacion)
            .Select(a => new AvisoDto(
                a.Id,
                a.Titulo,
                a.Mensaje,
                a.Tipo,
                a.SectorAfectado,
                a.FechaPublicacion,
                a.Activo))
            .ToListAsync();

        return Ok(avisos);
    }

    // GET: api/avisos/3
    [HttpGet("{id:int}")]
    public async Task<ActionResult<AvisoDto>> ObtenerAviso(int id)
    {
        var aviso = await _context.Avisos
            .AsNoTracking()
            .Where(a => a.Id == id)
            .Select(a => new AvisoDto(
                a.Id,
                a.Titulo,
                a.Mensaje,
                a.Tipo,
                a.SectorAfectado,
                a.FechaPublicacion,
                a.Activo))
            .FirstOrDefaultAsync();

        if (aviso is null)
            return NotFound();

        return Ok(aviso);
    }
}

public record AvisoDto(
    int Id,
    string Titulo,
    string Mensaje,
    string Tipo,
    string SectorAfectado,
    DateTime FechaPublicacion,
    bool Activo);