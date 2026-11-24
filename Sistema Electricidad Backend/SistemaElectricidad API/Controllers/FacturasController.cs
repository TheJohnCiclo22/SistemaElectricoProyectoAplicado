using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FacturasController : ControllerBase
{
    private readonly AppDbContext _context;

    public FacturasController(AppDbContext context)
    {
        _context = context;
    }

    private int? UsuarioActualId()
    {
        var sub = User.FindFirst("sub")?.Value
               ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(sub, out var id) ? id : null;
    }


    private bool EsPersonal() => User.IsInRole("Administrador") || User.IsInRole("Empleado");

    // GET: api/facturas?suministroId=1&estado=Pendiente
    [HttpGet]
    public async Task<ActionResult<IEnumerable<FacturaDto>>> ObtenerFacturas(
        [FromQuery] int? suministroId,
        [FromQuery] string? estado)
    {
        var usuarioId = UsuarioActualId();
        if (usuarioId is null) return Unauthorized();

        var query = _context.Facturas.AsNoTracking().AsQueryable();

        // Un cliente solo ve las facturas de sus propios suministros
        if (!EsPersonal())
            query = query.Where(f => f.Suministro!.UsuarioId == usuarioId.Value);

        if (suministroId.HasValue)
            query = query.Where(f => f.SuministroId == suministroId.Value);

        if (!string.IsNullOrWhiteSpace(estado))
            query = query.Where(f => f.Estado == estado);

        var facturas = await query
            .OrderByDescending(f => f.FechaEmision)
            .Select(f => new FacturaDto(
                f.Id,
                f.NumeroFactura,
                f.Suministro!.NumeroContrato,
                f.Monto,
                f.FechaEmision,
                f.FechaVencimiento,
                f.Estado))
            .ToListAsync();

        return Ok(facturas);
    }

    // GET: api/facturas/5
    // El documento de la factura solo se entrega si está pagada
    [HttpGet("{id:int}")]
    public async Task<ActionResult<FacturaDto>> ObtenerFactura(int id)
    {
        var usuarioId = UsuarioActualId();
        if (usuarioId is null) return Unauthorized();

        var query = _context.Facturas.AsNoTracking().Where(f => f.Id == id);

        if (!User.IsInRole("Administrador"))
            query = query.Where(f =>
                f.Suministro!.UsuarioId == usuarioId.Value &&
                f.Estado == "Pagada");

        var factura = await query
            .Select(f => new FacturaDto(
                f.Id,
                f.NumeroFactura,
                f.Suministro!.NumeroContrato,
                f.Monto,
                f.FechaEmision,
                f.FechaVencimiento,
                f.Estado))
            .FirstOrDefaultAsync();

        // Mismo 404 si no existe, no es tuya o no está pagada: no revela qué facturas existen
        if (factura is null)
            return NotFound();

        return Ok(factura);
    }
}

public record FacturaDto(
    int Id,
    string NumeroFactura,
    string NumeroContrato,
    decimal Monto,
    DateTime FechaEmision,
    DateTime FechaVencimiento,
    string Estado);