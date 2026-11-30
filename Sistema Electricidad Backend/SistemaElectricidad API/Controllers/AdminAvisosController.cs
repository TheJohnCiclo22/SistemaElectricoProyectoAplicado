using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

// Publicación y gestión de avisos. Solo para administradores.
[ApiController]
[Route("api/admin/avisos")]
[Authorize(Policy = "Gestion")]
public class AdminAvisosController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<AdminAvisosController> _logger;

    public AdminAvisosController(AppDbContext context, ILogger<AdminAvisosController> logger)
    {
        _context = context;
        _logger = logger;
    }

    // GET: api/admin/avisos  (activos e inactivos)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AvisoAdminDto>>> ObtenerTodos()
    {
        var avisos = await _context.Avisos
            .AsNoTracking()
            .OrderByDescending(a => a.FechaPublicacion)
            .Select(a => new AvisoAdminDto(
                a.Id, a.Titulo, a.Mensaje, a.Tipo, a.SectorAfectado, a.FechaPublicacion, a.Activo))
            .ToListAsync();

        return Ok(avisos);
    }

    // POST: api/admin/avisos
    [HttpPost]
    public async Task<ActionResult<AvisoAdminDto>> Crear([FromBody] GuardarAvisoDto dto)
    {
        var error = await ValidarAsync(dto);
        if (error is not null)
            return BadRequest(new { mensaje = error });

        var aviso = new Aviso
        {
            Titulo = dto.Titulo.Trim(),
            Mensaje = dto.Mensaje.Trim(),
            Tipo = dto.Tipo,
            SectorAfectado = dto.SectorAfectado.Trim(),
            Activo = dto.Activo,
            FechaPublicacion = DateTime.UtcNow
        };

        _context.Avisos.Add(aviso);

        
        _context.RegistrosActividad.Add(new RegistroActividad
        {
            UsuarioId = User.Id(),
            Modulo = "Avisos",
            Accion = "Publicar aviso",
            Detalle = $"Publicó el aviso \"{aviso.Titulo}\" para {aviso.SectorAfectado}."
        });


        await _context.SaveChangesAsync();

        _logger.LogInformation("El administrador {Admin} publicó el aviso {Aviso}", User.Id(), aviso.Id);

        return StatusCode(StatusCodes.Status201Created, Mapear(aviso));
    }

    // PUT: api/admin/avisos/5
    [HttpPut("{id:int}")]
    public async Task<ActionResult<AvisoAdminDto>> Actualizar(int id, [FromBody] GuardarAvisoDto dto)
    {
        var error = await ValidarAsync(dto);
        if (error is not null)
            return BadRequest(new { mensaje = error });

        var aviso = await _context.Avisos.FindAsync(id);
        if (aviso is null)
            return NotFound(new { mensaje = "El aviso no existe." });

        aviso.Titulo = dto.Titulo.Trim();
        aviso.Mensaje = dto.Mensaje.Trim();
        aviso.Tipo = dto.Tipo;
        aviso.SectorAfectado = dto.SectorAfectado.Trim();
        aviso.Activo = dto.Activo;

       
        _context.RegistrosActividad.Add(new RegistroActividad
        {
            UsuarioId = User.Id(),
            Modulo = "Avisos",
            Accion = "Editar aviso",
            Detalle = $"Editó el aviso \"{aviso.Titulo}\" ({aviso.SectorAfectado}).",
            EntidadId = id
        });


        await _context.SaveChangesAsync();

        _logger.LogInformation("El administrador {Admin} editó el aviso {Aviso}", User.Id(), id);

        return Ok(Mapear(aviso));
    }

    // PATCH: api/admin/avisos/5/activo  { "activo": false }
    [HttpPatch("{id:int}/activo")]
    public async Task<ActionResult<AvisoAdminDto>> CambiarActivo(int id, [FromBody] CambiarActivoDto dto)
    {
        var aviso = await _context.Avisos.FindAsync(id);
        if (aviso is null)
            return NotFound(new { mensaje = "El aviso no existe." });

        aviso.Activo = dto.Activo;
    
        _context.RegistrosActividad.Add(new RegistroActividad
        {
            UsuarioId = User.Id(),
            Modulo = "Avisos",
            Accion = dto.Activo ? "Activar aviso" : "Desactivar aviso",
            Detalle = $"{(dto.Activo ? "Activó" : "Desactivó")} el aviso \"{aviso.Titulo}\".",
            EntidadId = id
        });

        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "El administrador {Admin} {Accion} el aviso {Aviso}",
            User.Id(), dto.Activo ? "activó" : "desactivó", id);

        return Ok(Mapear(aviso));
    }

    private async Task<string?> ValidarAsync(GuardarAvisoDto dto)
    {
        var titulo = dto.Titulo.Trim();
        var mensaje = dto.Mensaje.Trim();
        var sectorAfectado = dto.SectorAfectado?.Trim() ?? string.Empty;

        if (titulo.Length < 3 || titulo.Length > 150)
            return "El título debe tener entre 3 y 150 caracteres.";
        if (mensaje.Length < 5 || mensaje.Length > 1000)
            return "El mensaje debe tener entre 5 y 1000 caracteres.";
        if (!Catalogos.TiposAviso.Contains(dto.Tipo))
            return "Selecciona un tipo de aviso válido.";

        if (sectorAfectado != "General")
        {
            var existeSector = await _context.Sectores
                .AnyAsync(s => s.NombreCompleto == sectorAfectado);

            if (!existeSector)
                return "Selecciona un sector válido registrado en el sistema.";
        }

        return null;
    }

    private static AvisoAdminDto Mapear(Aviso a) =>
        new(a.Id, a.Titulo, a.Mensaje, a.Tipo, a.SectorAfectado, a.FechaPublicacion, a.Activo);
}

public record GuardarAvisoDto(string Titulo, string Mensaje, string Tipo, string SectorAfectado, bool Activo = true);

public record CambiarActivoDto(bool Activo);

public record AvisoAdminDto(
    int Id,
    string Titulo,
    string Mensaje,
    string Tipo,
    string SectorAfectado,
    DateTime FechaPublicacion,
    bool Activo);
