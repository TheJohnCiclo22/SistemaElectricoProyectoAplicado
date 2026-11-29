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
    private readonly IWebHostEnvironment _env;

    public ReportesController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
    }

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
                r.ImagenUrl,
                r.NotaSeguimiento))
            .ToListAsync();

        return Ok(reportes);
    }

    // POST: api/reportes
    // El estado y la fecha los decide el servidor; lo que envíe el navegador se ignora.
    [HttpPost]
    [RequestSizeLimit(6 * 1024 * 1024)] // Límite 6 MB
    public async Task<IActionResult> CrearReporte([FromForm] CrearReporteFormDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Descripcion) || dto.Descripcion.Trim().Length < 10)
            return BadRequest(new { mensaje = "La descripción debe tener al menos 10 caracteres." });

        string? imagenUrl = null;

        if (dto.Imagen is { Length: > 0 })
        {
            var extensionesPermitidas = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            var extension = Path.GetExtension(dto.Imagen.FileName).ToLowerInvariant();

            if (!extensionesPermitidas.Contains(extension))
                return BadRequest(new { mensaje = "Formato no permitido. Usa JPG, PNG o WEBP." });

            if (dto.Imagen.Length > 5 * 1024 * 1024)
                return BadRequest(new { mensaje = "La imagen no puede superar los 5 MB." });

            var carpetaDestino = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "reportes");
            Directory.CreateDirectory(carpetaDestino);

            var nombreArchivo = $"{Guid.NewGuid():N}{extension}";
            var rutaCompleta = Path.Combine(carpetaDestino, nombreArchivo);

            await using var stream = new FileStream(rutaCompleta, FileMode.Create);
            await dto.Imagen.CopyToAsync(stream);

            imagenUrl = $"/uploads/reportes/{nombreArchivo}";
        }

        var reporte = new Reporte
        {
            SuministroId = dto.SuministroId,
            Tipo = dto.Tipo.Trim(),
            Descripcion = dto.Descripcion.Trim(),
            ImagenUrl = imagenUrl,
            Estado = "En revisión",
            FechaCreacion = DateTime.UtcNow
        };

        _context.Reportes.Add(reporte);
        await _context.SaveChangesAsync();

        return Ok(reporte);
    }

    // El suministro debe pertenecer a quien hace la petición (o ser administrador)
    private async Task<bool> PuedeAccederAsync(int suministroId) =>
        User.EsAdmin() ||
        await _context.Suministros.AnyAsync(s => s.Id == suministroId && s.UsuarioId == User.Id());
}

public class CrearReporteFormDto
{
    public int SuministroId { get; set; }
    public string Tipo { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public IFormFile? Imagen { get; set; }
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
    string? ImagenUrl,
    string? NotaSeguimiento);