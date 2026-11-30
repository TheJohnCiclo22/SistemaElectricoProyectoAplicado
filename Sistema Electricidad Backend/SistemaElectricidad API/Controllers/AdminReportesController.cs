using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

// Revisión y seguimiento de los reportes de todos los clientes. Solo para administradores.
[ApiController]
[Route("api/admin/reportes")]
[Authorize(Policy = "Gestion")]
public class AdminReportesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<AdminReportesController> _logger;

    public AdminReportesController(AppDbContext context, ILogger<AdminReportesController> logger)
    {
        _context = context;
        _logger = logger;
    }

    // GET: api/admin/reportes?estado=Recibido
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ReporteAdminDto>>> ObtenerTodos([FromQuery] string? estado)
    {
        var query = _context.Reportes
            .AsNoTracking()
            .Include(r => r.Suministro)
                .ThenInclude(s => s.Sector)
            .Include(r => r.Suministro)
                .ThenInclude(s => s.Usuario)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(estado))
            query = query.Where(r => r.Estado == estado);

        var reportes = await query
            .OrderByDescending(r => r.FechaCreacion)
            .ToListAsync();

        return Ok(reportes.Select(Mapear));
    }

    // PATCH: api/admin/reportes/5/estado  { "estado": "Asignado", "nota": "Cuadrilla 2" }
    [HttpPatch("{id:int}/estado")]
    public async Task<ActionResult<ReporteAdminDto>> CambiarEstado(int id, [FromBody] CambiarEstadoReporteDto dto)
    {
        var reporte = await _context.Reportes
            .Include(r => r.Suministro)
                .ThenInclude(s => s.Sector)
            .Include(r => r.Suministro)
                .ThenInclude(s => s.Usuario)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (reporte is null)
            return NotFound(new { mensaje = "El reporte no existe." });

        if (!Siguientes(reporte.Estado).Contains(dto.Estado))
            return Conflict(new { mensaje = "Ese cambio de estado no está permitido para este reporte." });

        var nota = dto.Nota?.Trim();
        if (nota is { Length: > 1000 })
            return BadRequest(new { mensaje = "La nota no puede superar los 1000 caracteres." });

        var anterior = reporte.Estado;
        reporte.Estado = dto.Estado;
        reporte.FechaActualizacion = DateTime.UtcNow;
        if (!string.IsNullOrEmpty(nota))
            reporte.NotaSeguimiento = nota;


        _context.RegistrosActividad.Add(new RegistroActividad
        {
            UsuarioId = User.Id(),
            Modulo = "Reportes",
            Accion = "Actualizar reporte",
            Detalle = $"Cambió el reporte #{id} ({reporte.Suministro?.NumeroContrato}) de {anterior} a {dto.Estado}.",
            EntidadId = id
        });


        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "El administrador {Admin} cambió el reporte {Reporte} de {Antes} a {Despues}",
            User.Id(), id, anterior, dto.Estado);

        return Ok(Mapear(reporte));
    }

    private static string[] Siguientes(string estado) =>
        Catalogos.TransicionesReporte.TryGetValue(estado, out var siguientes) ? siguientes : Array.Empty<string>();

    private static ReporteAdminDto Mapear(Reporte r) => new(
        r.Id,
        r.SuministroId,
        r.Suministro?.NumeroContrato ?? "",
        r.Suministro?.Sector?.NombreCompleto ?? "Sin sector",
        r.Suministro?.Usuario?.NombreCompleto ?? "Sin usuario",
        r.Tipo,
        r.Descripcion,
        r.Estado,
        r.FechaCreacion,
        r.FechaActualizacion,
        r.NotaSeguimiento,
        r.ImagenUrl,
        Siguientes(r.Estado));
}

public record CambiarEstadoReporteDto(string Estado, string? Nota);

public record ReporteAdminDto(
    int Id,
    int SuministroId,
    string NumeroContrato,
    string Sector,
    string NombreCliente,
    string Tipo,
    string Descripcion,
    string Estado,
    DateTime FechaCreacion,
    DateTime? FechaActualizacion,
    string? NotaSeguimiento,
    string? ImagenUrl,
    string[] Siguientes);