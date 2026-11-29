using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SuministrosController : ControllerBase
{
    private readonly AppDbContext _context;

    public SuministrosController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("usuario/{usuarioId:int}")]
    public async Task<ActionResult<IEnumerable<SuministroDto>>> ObtenerPorUsuario(int usuarioId)
    {
        // Un cliente solo puede consultar sus propios suministros
        if (usuarioId != User.Id() && !User.EsAdmin())
            return Forbid();

        var suministros = await _context.Suministros
            .AsNoTracking()
            .Where(s => s.UsuarioId == usuarioId)
            .Select(s => new SuministroDto(
                s.Id,
                s.NumeroContrato,
                s.Direccion,
                s.Sector.NombreCompleto,
                s.Consumos
                    .OrderBy(c => c.Anio)
                    .ThenBy(c => c.Mes)
                    .Select(c => new ConsumoSuministroDto(
                        c.Id,
                        c.Anio,
                        c.Mes,
                        c.KilovatiosHora,
                        c.CostoEstimado
                    ))
                    .ToList(),
                s.Facturas
                    .OrderByDescending(f => f.FechaEmision)
                    .Select(f => new FacturaSuministroDto(
                        f.Id,
                        f.NumeroFactura,
                        f.Monto,
                        f.FechaEmision,
                        f.FechaVencimiento,
                        f.Estado
                    ))
                    .ToList()
            ))
            .ToListAsync();

        return Ok(suministros);
    }

    [Authorize(Policy = "Gestion")]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<SuministroAdminDto>>> ObtenerTodos()
    {
        var suministros = await _context.Suministros
            .AsNoTracking()
            .Include(s => s.Usuario)
            .Select(s => new SuministroAdminDto(
                s.Id,
                s.NumeroContrato,
                s.Direccion,
                s.Sector.NombreCompleto,
                s.Usuario != null ? s.Usuario.NombreCompleto : "Sin usuario"
            ))
            .ToListAsync();

        return Ok(suministros);
    }
}

public record SuministroDto(
    int Id,
    string NumeroContrato,
    string Direccion,
    string Sector,
    List<ConsumoSuministroDto> Consumos,
    List<FacturaSuministroDto> Facturas
);

public record ConsumoSuministroDto(
    int Id,
    int Anio,
    int Mes,
    decimal KilovatiosHora,
    decimal CostoEstimado
);

public record FacturaSuministroDto(
    int Id,
    string NumeroFactura,
    decimal Monto,
    DateTime FechaEmision,
    DateTime FechaVencimiento,
    string Estado
);

public record SuministroAdminDto(
    int Id,
    string NumeroContrato,
    string Direccion,
    string Sector,
    string NombreCliente
);
