using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/admin/solicitudes")]
[Authorize(Policy = "Gestion")]
public class AdminSolicitudesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<AdminSolicitudesController> _logger;

    public AdminSolicitudesController(AppDbContext context, ILogger<AdminSolicitudesController> logger)
    {
        _context = context;
        _logger = logger;
    }

    // GET: api/admin/solicitudes?estado=Pendiente
    [HttpGet]
    public async Task<ActionResult<IEnumerable<SolicitudAdminDto>>> ObtenerTodas([FromQuery] string? estado)
    {
        var query = _context.SolicitudesSuministro
            .AsNoTracking()
            .Include(s => s.ResueltoPor)
            .Include(s => s.Suministro)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(estado))
            query = query.Where(s => s.Estado == estado);

        var lista = await query
            .OrderBy(s => s.Estado == "Pendiente" ? 0 : 1)
            .ThenByDescending(s => s.FechaSolicitud)
            .ToListAsync();

        return Ok(lista.Select(Mapear));
    }

    // POST: api/admin/solicitudes/5/aprobar
    [HttpPost("{id:int}/aprobar")]
    public async Task<ActionResult<SolicitudAdminDto>> Aprobar(int id)
    {
        var solicitud = await _context.SolicitudesSuministro
            .Include(s => s.ResueltoPor)
            .Include(s => s.Suministro)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (solicitud is null)
            return NotFound(new { mensaje = "La solicitud no existe." });

        if (solicitud.Estado != "Pendiente")
            return Conflict(new { mensaje = $"Esta solicitud ya fue {solicitud.Estado.ToLowerInvariant()}." });

        if (await _context.Usuarios.AnyAsync(u => u.Email == solicitud.Email))
            return Conflict(new { mensaje = "Ya existe un usuario registrado con ese correo electrónico." });

        var sector = await _context.Sectores
            .FirstOrDefaultAsync(s => s.NombreCompleto == solicitud.SectorNombreCompleto);

        if (sector is null)
        {
            sector = new Sector
            {
                Nombre = solicitud.SectorNombre,
                Municipio = solicitud.SectorMunicipio,
                Provincia = solicitud.SectorProvincia,
                NombreCompleto = solicitud.SectorNombreCompleto,
                Latitud = solicitud.SectorLatitud,
                Longitud = solicitud.SectorLongitud
            };
        }

        var contrato = await Contratos.SiguienteNumeroAsync(_context);

        var nuevoUsuario = new Usuario
        {
            NombreCompleto = solicitud.NombreCompleto,
            Email = solicitud.Email,
            PasswordHash = solicitud.PasswordHash,
            Rol = "Cliente",
            FechaCreacion = DateTime.UtcNow
        };

        var nuevoSuministro = new Suministro
        {
            NumeroContrato = contrato,
            Direccion = solicitud.Direccion,
            Sector = sector,
            Usuario = nuevoUsuario
        };

        solicitud.Estado = "Aprobada";
        solicitud.FechaResolucion = DateTime.UtcNow;
        solicitud.ResueltoPorId = User.Id();
        solicitud.Suministro = nuevoSuministro;

        _context.Usuarios.Add(nuevoUsuario);
        _context.Suministros.Add(nuevoSuministro);

        _context.RegistrosActividad.Add(new RegistroActividad
        {
            UsuarioId = User.Id(),
            Modulo = "Solicitudes",
            Accion = "Aprobar solicitud",
            Detalle = $"Aprobó la solicitud #{solicitud.Id} de {solicitud.NombreCompleto} y generó el contrato {contrato}.",
            EntidadId = solicitud.Id
        });



        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { mensaje = "No se pudo aprobar la solicitud. Inténtalo de nuevo." });
        }

        _logger.LogInformation(
            "El usuario {Agente} aprobó la solicitud {Solicitud} y creó el contrato {Contrato}",
            User.Id(), solicitud.Id, contrato);

        var agente = await _context.Usuarios.AsNoTracking().FirstOrDefaultAsync(u => u.Id == User.Id());
        solicitud.ResueltoPor = agente;

        return Ok(Mapear(solicitud));
    }

    // POST: api/admin/solicitudes/5/rechazar  { "motivo": "Dirección fuera de cobertura" }
    [HttpPost("{id:int}/rechazar")]
    public async Task<ActionResult<SolicitudAdminDto>> Rechazar(int id, [FromBody] RechazarSolicitudDto dto)
    {
        var motivo = dto.Motivo?.Trim() ?? string.Empty;
        if (motivo.Length < 5 || motivo.Length > 500)
            return BadRequest(new { mensaje = "Indica un motivo de rechazo (entre 5 y 500 caracteres)." });

        var solicitud = await _context.SolicitudesSuministro
            .Include(s => s.ResueltoPor)
            .Include(s => s.Suministro)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (solicitud is null)
            return NotFound(new { mensaje = "La solicitud no existe." });

        if (solicitud.Estado != "Pendiente")
            return Conflict(new { mensaje = $"Esta solicitud ya fue {solicitud.Estado.ToLowerInvariant()}." });

        solicitud.Estado = "Rechazada";
        solicitud.MotivoRechazo = motivo;
        solicitud.FechaResolucion = DateTime.UtcNow;
        solicitud.ResueltoPorId = User.Id();


        _context.RegistrosActividad.Add(new RegistroActividad
        {
            UsuarioId = User.Id(),
            Modulo = "Solicitudes",
            Accion = "Rechazar solicitud",
            Detalle = $"Rechazó la solicitud #{solicitud.Id} de {solicitud.NombreCompleto}. Motivo: {motivo}",
            EntidadId = solicitud.Id
        });


        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "El usuario {Agente} rechazó la solicitud {Solicitud}",
            User.Id(), solicitud.Id);

        var agente = await _context.Usuarios.AsNoTracking().FirstOrDefaultAsync(u => u.Id == User.Id());
        solicitud.ResueltoPor = agente;

        return Ok(Mapear(solicitud));
    }

    private static SolicitudAdminDto Mapear(SolicitudSuministro s) => new(
        s.Id,
        s.NombreCompleto,
        s.Email,
        s.Direccion,
        s.SectorNombreCompleto,
        s.Estado,
        s.FechaSolicitud,
        s.FechaResolucion,
        s.ResueltoPor?.NombreCompleto,
        s.MotivoRechazo,
        s.Suministro?.NumeroContrato);
}

public record RechazarSolicitudDto(string Motivo);

public record SolicitudAdminDto(
    int Id,
    string NombreCompleto,
    string Email,
    string Direccion,
    string Sector,
    string Estado,
    DateTime FechaSolicitud,
    DateTime? FechaResolucion,
    string? ResueltoPor,
    string? MotivoRechazo,
    string? NumeroContratoGenerado);