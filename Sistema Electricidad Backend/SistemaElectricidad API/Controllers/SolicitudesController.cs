using System.Collections.Concurrent;
using System.Net.Mail;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/solicitudes")]
public class SolicitudesController : ControllerBase
{
    private static readonly ConcurrentDictionary<string, List<DateTime>> IntentosPorIp = new();
    private const int MaxSolicitudesPorHora = 5;

    private readonly AppDbContext _context;
    private readonly PasswordHasher<Usuario> _hasher = new();

    public SolicitudesController(AppDbContext context)
    {
        _context = context;
    }

    // POST: api/solicitudes (Público)
    [HttpPost]
    public async Task<ActionResult<SolicitudPublicaRespuestaDto>> Crear([FromBody] CrearSolicitudSuministroDto dto)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "desconocida";
        if (SuperoLimitePorIp(ip))
        {
            return StatusCode(StatusCodes.Status429TooManyRequests, new
            {
                mensaje = "Has enviado demasiadas solicitudes recientemente. Inténtalo de nuevo más tarde."
            });
        }

        var nombre = dto.NombreCompleto?.Trim() ?? string.Empty;
        var email = dto.Email?.Trim().ToLowerInvariant() ?? string.Empty;
        var direccion = dto.Direccion?.Trim() ?? string.Empty;

        if (nombre.Length < 3 || nombre.Length > 150)
            return BadRequest(new { mensaje = "Escribe tu nombre completo (entre 3 y 150 caracteres)." });

        if (!EsCorreoValido(email))
            return BadRequest(new { mensaje = "Escribe un correo electrónico válido." });

        if (!EsContrasenaValida(dto.Password))
            return BadRequest(new { mensaje = "La contraseña debe tener al menos 8 caracteres, con letras y números." });

        if (direccion.Length < 5 || direccion.Length > 250)
            return BadRequest(new { mensaje = "Escribe la dirección exacta del servicio (entre 5 y 250 caracteres)." });

        if (dto.Sector is null ||
            string.IsNullOrWhiteSpace(dto.Sector.Nombre) ||
            string.IsNullOrWhiteSpace(dto.Sector.NombreCompleto))
        {
            return BadRequest(new { mensaje = "Busca tu sector y selecciona una ubicación de la lista." });
        }

        var nombreSectorCompleto = dto.Sector.NombreCompleto.Trim();
        if (nombreSectorCompleto.Length > 200)
            return BadRequest(new { mensaje = "El nombre del sector es demasiado largo." });

        if (await _context.Usuarios.AnyAsync(u => u.Email == email))
        {
            return Conflict(new
            {
                mensaje = "Ya existe una cuenta registrada con ese correo. Inicia sesión para gestionar tu servicio."
            });
        }

        if (await _context.SolicitudesSuministro.AnyAsync(s => s.Email == email && s.Estado == "Pendiente"))
        {
            return Conflict(new
            {
                mensaje = "Ya tienes una solicitud pendiente de revisión con este correo electrónico."
            });
        }

        var usuarioTemporal = new Usuario { Email = email, NombreCompleto = nombre };
        var passwordHash = _hasher.HashPassword(usuarioTemporal, dto.Password);

        var solicitud = new SolicitudSuministro
        {
            NombreCompleto = nombre,
            Email = email,
            PasswordHash = passwordHash,
            Direccion = direccion,
            SectorNombre = dto.Sector.Nombre.Trim(),
            SectorMunicipio = dto.Sector.Municipio?.Trim(),
            SectorProvincia = dto.Sector.Provincia?.Trim(),
            SectorNombreCompleto = nombreSectorCompleto,
            SectorLatitud = dto.Sector.Latitud,
            SectorLongitud = dto.Sector.Longitud,
            Estado = "Pendiente",
            FechaSolicitud = DateTime.UtcNow
        };

        _context.SolicitudesSuministro.Add(solicitud);
        await _context.SaveChangesAsync();

        RegistrarIntentoIp(ip);

        return StatusCode(StatusCodes.Status201Created, new SolicitudPublicaRespuestaDto(
            solicitud.Id,
            solicitud.NombreCompleto,
            solicitud.Email,
            solicitud.SectorNombreCompleto,
            solicitud.Estado,
            solicitud.FechaSolicitud,
            "Tu solicitud fue enviada. Un agente revisará tus datos y activará tu cuenta y contrato."
        ));
    }

    private static bool SuperoLimitePorIp(string ip)
    {
        var limite = DateTime.UtcNow.AddHours(-1);
        var lista = IntentosPorIp.GetOrAdd(ip, _ => new List<DateTime>());
        lock (lista)
        {
            lista.RemoveAll(t => t < limite);
            return lista.Count >= MaxSolicitudesPorHora;
        }
    }

    private static void RegistrarIntentoIp(string ip)
    {
        var lista = IntentosPorIp.GetOrAdd(ip, _ => new List<DateTime>());
        lock (lista)
        {
            lista.Add(DateTime.UtcNow);
        }
    }

    private static bool EsCorreoValido(string email) =>
        email.Length <= 150 &&
        MailAddress.TryCreate(email, out var direccion) &&
        direccion.Address == email &&
        direccion.Host.Contains('.');

    private static bool EsContrasenaValida(string? password) =>
        !string.IsNullOrEmpty(password) &&
        password.Length >= 8 &&
        password.Length <= 100 &&
        password.Any(char.IsLetter) &&
        password.Any(char.IsDigit);
}

public record CrearSolicitudSuministroDto(
    string NombreCompleto,
    string Email,
    string Password,
    string Direccion,
    SectorRegistroDto? Sector);

public record SolicitudPublicaRespuestaDto(
    int Id,
    string NombreCompleto,
    string Email,
    string Sector,
    string Estado,
    DateTime FechaSolicitud,
    string Mensaje);