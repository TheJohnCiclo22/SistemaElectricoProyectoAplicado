using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FacturasController : ControllerBase
{
    private readonly AppDbContext _context;

    public FacturasController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/facturas?suministroId=1&estado=Pendiente
    [HttpGet]
    public async Task<ActionResult<IEnumerable<FacturaDto>>> ObtenerFacturas(
        [FromQuery] int? suministroId,
        [FromQuery] string? estado)
    {
        var query = _context.Facturas.AsNoTracking().AsQueryable();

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
    [HttpGet("{id:int}")]
    public async Task<ActionResult<FacturaDto>> ObtenerFactura(int id)
    {
        var factura = await _context.Facturas
            .AsNoTracking()
            .Where(f => f.Id == id)
            .Select(f => new FacturaDto(
                f.Id,
                f.NumeroFactura,
                f.Suministro!.NumeroContrato,
                f.Monto,
                f.FechaEmision,
                f.FechaVencimiento,
                f.Estado))
            .FirstOrDefaultAsync();

        if (factura is null)
            return NotFound();

        return Ok(factura);
    }
}

// Lo que la API devuelve al frontend (más adelante conviene moverlo a una carpeta Dtos)
public record FacturaDto(
    int Id,
    string NumeroFactura,
    string NumeroContrato,
    decimal Monto,
    DateTime FechaEmision,
    DateTime FechaVencimiento,
    string Estado);