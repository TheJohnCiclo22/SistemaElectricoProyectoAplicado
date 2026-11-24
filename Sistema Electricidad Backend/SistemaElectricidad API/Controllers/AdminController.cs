using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;
using static SistemaElectricidad_API.Controllers.ConsumosController;

namespace SistemaElectricidad_API.Controllers;

// Resumen del sistema y gestión de usuarios. Solo para administradores.
[ApiController]
[Route("api/admin")]
[Authorize(Policy = "Gestion")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<AdminController> _logger;

    public AdminController(AppDbContext context, ILogger<AdminController> logger)
    {
        _context = context;
        _logger = logger;
    }

    // GET: api/admin/resumen
    [HttpGet("resumen")]
    public async Task<ActionResult<ResumenAdminDto>> ObtenerResumen()
    {
        var estadosCerrados = new[] { "Resuelto", "Cerrado" };

        var resumen = new ResumenAdminDto(
            TotalClientes: await _context.Usuarios.CountAsync(u => u.Rol == "Cliente"),
            TotalSuministros: await _context.Suministros.CountAsync(),
            FacturasPendientes: await _context.Facturas.CountAsync(f => f.Estado != "Pagada"),
            MontoPorCobrar: await _context.Facturas
                .Where(f => f.Estado != "Pagada")
                .SumAsync(f => (decimal?)f.Monto) ?? 0m,
            ReportesAbiertos: await _context.Reportes.CountAsync(r => !estadosCerrados.Contains(r.Estado)),
            AvisosActivos: await _context.Avisos.CountAsync(a => a.Activo));

        return Ok(resumen);
    }

    // GET: api/admin/usuarios
    [Authorize(Policy = "SoloAdmin")]
    [HttpGet("usuarios")]
    public async Task<ActionResult<IEnumerable<UsuarioAdminDto>>> ObtenerUsuarios()
    {
        var usuarios = await _context.Usuarios
            .AsNoTracking()
            .OrderBy(u => u.NombreCompleto)
            .Select(u => new UsuarioAdminDto(
                u.Id,
                u.NombreCompleto,
                u.Email,
                u.Rol,
                u.FechaCreacion,
                u.Suministros.Count))
            .ToListAsync();

        return Ok(usuarios);
    }

    // PATCH: api/admin/usuarios/3/rol  { "rol": "Administrador" }
    [Authorize(Policy = "SoloAdmin")]
    [HttpPatch("usuarios/{id:int}/rol")]
    public async Task<ActionResult<UsuarioAdminDto>> CambiarRol(int id, [FromBody] CambiarRolDto dto)
    {
        if (!Catalogos.Roles.Contains(dto.Rol))
            return BadRequest(new { mensaje = "Rol no válido." });

        if (id == User.Id())
            return BadRequest(new { mensaje = "No puedes cambiar tu propio rol." });

        var usuario = await _context.Usuarios
            .Include(u => u.Suministros)
            .FirstOrDefaultAsync(u => u.Id == id);

        if (usuario is null)
            return NotFound(new { mensaje = "El usuario no existe." });

        var anterior = usuario.Rol;
        usuario.Rol = dto.Rol;
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "El administrador {Admin} cambió el rol del usuario {Usuario} de {Antes} a {Despues}",
            User.Id(), id, anterior, dto.Rol);

        return Ok(new UsuarioAdminDto(
            usuario.Id,
            usuario.NombreCompleto,
            usuario.Email,
            usuario.Rol,
            usuario.FechaCreacion,
            usuario.Suministros.Count));
    }

    //// GET: api/admin/suministros
    //[HttpGet("suministros")]
    //public async Task<ActionResult<IEnumerable<object>>> GetSuministrosAdmin()
    //{
    //    var suministros = await _context.Suministros
    //        .Include(s => s.Usuario)
    //        .Select(s => new {
    //            id = s.Id,
    //            numeroContrato = s.NumeroContrato,
    //            nombreCliente = s.Usuario != null ? s.Usuario.NombreCompleto : "Sin Asignar",
    //            sector = s.Sector
    //        })
    //        .ToListAsync();

    //    return Ok(suministros);
    //}
    // POST: api/admin/consumos-facturas
    //[HttpPost("consumos-facturas")]
    //public async Task<IActionResult> RegistrarConsumoYFactura([FromBody] RegistrarConsumoDto dto)
    //{
    //    var suministro = await _context.Suministros.FindAsync(dto.SuministroId);
    //    if (suministro == null)
    //        return NotFound(new { mensaje = "El suministro o contrato no fue encontrado." });

    //    // 1. Calcular costo estimado (ej: 7.50 por kWh)
    //    decimal costoTotal = dto.KilovatiosHora * 7.50m;

    //    // 2. Registrar el consumo mensual
    //    var nuevoConsumo = new ConsumoMensual
    //    {
    //        SuministroId = dto.SuministroId,
    //        Anio = dto.Anio,
    //        Mes = dto.Mes,
    //        KilovatiosHora = dto.KilovatiosHora,
    //        CostoEstimado = costoTotal
    //    };

    //    // CORREGIDO AQUÍ: Usamos _context.Consumos tal como está en tu DbContext
    //    _context.Consumos.Add(nuevoConsumo);

    //    // 3. Emitir la factura asociada
    //    var nuevaFactura = new Factura
    //    {
    //        SuministroId = dto.SuministroId,
    //        Monto = costoTotal,
    //        Estado = "Pendiente",
    //        FechaEmision = DateTime.UtcNow,
    //        FechaVencimiento = DateTime.UtcNow.AddDays(30)
    //    };
    //    _context.Facturas.Add(nuevaFactura);

    //    await _context.SaveChangesAsync();

    //    _logger.LogInformation("El administrador {Admin} registró consumo mensual y emitió factura para el suministro ID {SuministroId}", User.Id(), dto.SuministroId);

    //    return Ok(new { mensaje = "Consumo registrado y factura emitida exitosamente." });
    //}
}




public record CambiarRolDto(string Rol);

public record ResumenAdminDto(
    int TotalClientes,
    int TotalSuministros,
    int FacturasPendientes,
    decimal MontoPorCobrar,
    int ReportesAbiertos,
    int AvisosActivos);

public record UsuarioAdminDto(
    int Id,
    string NombreCompleto,
    string Email,
    string Rol,
    DateTime FechaCreacion,
    int CantidadSuministros);

public record RegistrarConsumoDto(
    int SuministroId,
    int Anio,
    int Mes,
    decimal KilovatiosHora);