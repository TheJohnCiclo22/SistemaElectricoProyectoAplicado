using System.Net.Mail;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    
    private readonly AppDbContext _context;
    private readonly IConfiguration _config;
    private readonly PasswordHasher<Usuario> _hasher = new();

    public AuthController(AppDbContext context, IConfiguration config)
    {
        _context = context;
        _config = config;
    }

    [HttpGet("sectores")]
    public async Task<ActionResult<IEnumerable<string>>> ObtenerSectores()
    {
        var sectores = await _context.Sectores
            .AsNoTracking()
            .OrderBy(s => s.NombreCompleto)
            .Select(s => s.NombreCompleto)
            .ToListAsync();

        return Ok(sectores);
    }

    // POST: api/auth/login
    [HttpPost("login")]
    public async Task<ActionResult<AuthRespuestaDto>> Login([FromBody] LoginDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            return BadRequest(new { mensaje = "Ingresa tu correo y contraseña." });

        var email = dto.Email.Trim().ToLowerInvariant();
        var usuario = await _context.Usuarios.AsNoTracking().FirstOrDefaultAsync(u => u.Email == email);

        if (usuario is null ||
            _hasher.VerifyHashedPassword(usuario, usuario.PasswordHash, dto.Password) == PasswordVerificationResult.Failed)
        {
            return Unauthorized(new { mensaje = "Correo o contraseña incorrectos." });
        }

        return Ok(CrearRespuesta(usuario));
    }

    // POST: api/auth/registro
    // Crea un cliente con su primer suministro. El rol siempre es "Cliente":
    // un administrador solo se crea desde la base de datos o desde el panel de administración.
    [HttpPost("registro")]
    public async Task<ActionResult<AuthRespuestaDto>> Registro([FromBody] RegistroDto dto)
    {
        var nombre = dto.NombreCompleto.Trim();
        var email = dto.Email.Trim().ToLowerInvariant();
        var direccion = dto.Direccion.Trim();

        if (nombre.Length < 3 || nombre.Length > 150)
            return BadRequest(new { mensaje = "Escribe tu nombre completo (mínimo 3 caracteres)." });

        if (!EsCorreoValido(email))
            return BadRequest(new { mensaje = "Escribe un correo electrónico válido." });

        if (!EsContrasenaValida(dto.Password))
            return BadRequest(new { mensaje = "La contraseña debe tener al menos 8 caracteres, con letras y números." });

        if (direccion.Length < 5 || direccion.Length > 250)
            return BadRequest(new { mensaje = "Escribe la dirección del servicio." });

        if (dto.Sector is null ||
            string.IsNullOrWhiteSpace(dto.Sector.Nombre) ||
            string.IsNullOrWhiteSpace(dto.Sector.NombreCompleto))
        {
            return BadRequest(new { mensaje = "Busca y selecciona un sector válido." });
        }

        var nombreSectorCompleto = dto.Sector.NombreCompleto.Trim();
        if (nombreSectorCompleto.Length > 200)
            return BadRequest(new { mensaje = "El nombre del sector es demasiado largo." });

        if (await _context.Usuarios.AnyAsync(u => u.Email == email))
            return Conflict(new { mensaje = "Ya existe una cuenta con ese correo." });

        // Busca el sector en la BD; si es la primera vez que aparece, lo registra
        var sector = await _context.Sectores
            .FirstOrDefaultAsync(s => s.NombreCompleto == nombreSectorCompleto);

        if (sector is null)
        {
            sector = new Sector
            {
                Nombre = dto.Sector.Nombre.Trim(),
                Municipio = dto.Sector.Municipio?.Trim(),
                Provincia = dto.Sector.Provincia?.Trim(),
                NombreCompleto = nombreSectorCompleto,
                Latitud = dto.Sector.Latitud,
                Longitud = dto.Sector.Longitud
            };
        }

        var usuario = new Usuario
        {
            NombreCompleto = nombre,
            Email = email,
            Rol = "Cliente"
        };
        usuario.PasswordHash = _hasher.HashPassword(usuario, dto.Password);
        usuario.Suministros.Add(new Suministro
        {
            NumeroContrato = await SiguienteNumeroContratoAsync(),
            Direccion = direccion,
            Sector = sector
        });

        _context.Usuarios.Add(usuario);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { mensaje = "No se pudo crear la cuenta. Inténtalo de nuevo." });
        }

        return StatusCode(StatusCodes.Status201Created, CrearRespuesta(usuario));
    }

    // GET: api/auth/me  (requiere token)
    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UsuarioSesionDto>> Perfil()
    {
        var id = int.TryParse(User.FindFirst("sub")?.Value, out var valor) ? valor : 0;
        var usuario = await _context.Usuarios.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id);

        if (usuario is null)
            return Unauthorized();

        return Ok(new UsuarioSesionDto(usuario.Id, usuario.NombreCompleto, usuario.Email, usuario.Rol));
    }

    private AuthRespuestaDto CrearRespuesta(Usuario usuario)
    {
        var minutos = _config.GetValue("Jwt:MinutosExpiracion", 120);
        var expira = DateTime.UtcNow.AddMinutes(minutos);

        var descriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim("sub", usuario.Id.ToString()),
                new Claim("name", usuario.NombreCompleto),
                new Claim("email", usuario.Email),
                new Claim("role", usuario.Rol)
            }),
            Expires = expira,
            Issuer = _config["Jwt:Issuer"],
            Audience = _config["Jwt:Audience"],
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!)),
                SecurityAlgorithms.HmacSha256)
        };

        var token = new JsonWebTokenHandler().CreateToken(descriptor);

        return new AuthRespuestaDto(
            token,
            expira,
            new UsuarioSesionDto(usuario.Id, usuario.NombreCompleto, usuario.Email, usuario.Rol));
    }

    private async Task<string> SiguienteNumeroContratoAsync()
    {
        var existentes = await _context.Suministros.AsNoTracking().Select(s => s.NumeroContrato).ToListAsync();

        var maximo = existentes
            .Select(n => n.StartsWith("CNT-") && int.TryParse(n[4..], out var v) ? v : 0)
            .DefaultIfEmpty(1000)
            .Max();

        return $"CNT-{Math.Max(maximo, 1000) + 1}";
    }

    private static bool EsCorreoValido(string email) =>
        email.Length <= 150 &&
        MailAddress.TryCreate(email, out var direccion) &&
        direccion.Address == email &&
        direccion.Host.Contains('.');

    private static bool EsContrasenaValida(string password) =>
        password.Length >= 8 &&
        password.Length <= 100 &&
        password.Any(char.IsLetter) &&
        password.Any(char.IsDigit);
}

public record LoginDto(string Email, string Password);

public class RegistroDto
{
    public string NombreCompleto { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Direccion { get; set; } = string.Empty;
    public SectorRegistroDto? Sector { get; set; }
}

public class SectorRegistroDto
{
    public string Nombre { get; set; } = string.Empty;
    public string? Municipio { get; set; }
    public string? Provincia { get; set; }
    public string NombreCompleto { get; set; } = string.Empty;
    public double? Latitud { get; set; }
    public double? Longitud { get; set; }
}
public record UsuarioSesionDto(int Id, string NombreCompleto, string Email, string Rol);

public record AuthRespuestaDto(string Token, DateTime Expira, UsuarioSesionDto Usuario);
