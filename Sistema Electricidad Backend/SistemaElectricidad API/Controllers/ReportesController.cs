using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

[Route("api/reportes")]
[ApiController]
[Authorize]
public class ReportesController : ControllerBase
{
    private readonly AppDbContext _context;

    public ReportesController(AppDbContext context) => _context = context;

    // GET: api/reportes/suministro/1
    [HttpGet("suministro/{suministroId:int}")]
    public async Task<ActionResult<IEnumerable<ReporteClienteDto>>> GetReportes(int suministroId)
    {
        if (!await PuedeAccederAsync(suministroId))
            return Forbid();

        var reportes = await _context.Reportes
            .AsNoTracking()
            .Where(r => r.SuministroId == suministroId)
            .OrderByDescending(r => r.FechaCreacion)
            .Select(r => new ReporteClienteDto(
                r.Id,
                r.SuministroId,
                r.Tipo,
                r.Descripcion,
                r.Estado,
                r.FechaCreacion,
                r.FechaActualizacion,
                r.NotaSeguimiento))
            .ToListAsync();

        return Ok(reportes);
    }

    // POST: api/reportes
    // El estado y la fecha los decide el servidor; lo que envíe el navegador se ignora.
    [HttpPost]
    public async Task<ActionResult<ReporteClienteDto>> CrearReporte([FromBody] CrearReporteDto dto)
    {
        if (!Catalogos.TiposReporte.Contains(dto.Tipo))
            return BadRequest(new { mensaje = "Selecciona un tipo de incidencia válido." });

        var descripcion = dto.Descripcion.Trim();
        if (descripcion.Length < 10 || descripcion.Length > 1000)
            return BadRequest(new { mensaje = "La descripción debe tener entre 10 y 1000 caracteres." });

        if (!await PuedeAccederAsync(dto.SuministroId))
            return Forbid();

        var reporte = new Reporte
        {
            SuministroId = dto.SuministroId,
            Tipo = dto.Tipo,
            Descripcion = descripcion
        };

        _context.Reportes.Add(reporte);
        await _context.SaveChangesAsync();

        return Ok(new ReporteClienteDto(
            reporte.Id,
            reporte.SuministroId,
            reporte.Tipo,
            reporte.Descripcion,
            reporte.Estado,
            reporte.FechaCreacion,
            reporte.FechaActualizacion,
            reporte.NotaSeguimiento));
    }

    // El suministro debe pertenecer a quien hace la petición (o ser administrador)
    private async Task<bool> PuedeAccederAsync(int suministroId) =>
        User.EsAdmin() ||
        await _context.Suministros.AnyAsync(s => s.Id == suministroId && s.UsuarioId == User.Id());
}

public record CrearReporteDto(int SuministroId, string Tipo, string Descripcion);

public record ReporteClienteDto(
    int Id,
    int SuministroId,
    string Tipo,
    string Descripcion,
    string Estado,
    DateTime FechaCreacion,
    DateTime? FechaActualizacion,
    string? NotaSeguimiento);
