using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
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
        var suministros = await _context.Suministros
            .AsNoTracking()
            .Where(s => s.UsuarioId == usuarioId)
            .Include(s => s.Consumos) // Aseguramos incluir la relación
            .Include(s => s.Facturas)
            .Select(s => new SuministroDto(
                s.Id,
                s.NumeroContrato,
                s.Direccion,
                s.Sector,
                // Mapeamos los consumos para que el gráfico los reciba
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
                // Mapeamos las facturas
                s.Facturas
                    .OrderByDescending(f => f.FechaEmision)
                    .Select(f => new FacturaSuministroDto(
                        f.Id,
                        f.NumeroFactura,
                        f.Monto,
                        f.FechaEmision,
                        f.Estado
                    ))
                    .ToList()
            ))
            .ToListAsync();

        return Ok(suministros);
    }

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
                s.Sector,
                s.Usuario != null ? s.Usuario.NombreCompleto : "Sin usuario"
            ))
            .ToListAsync();

        return Ok(suministros);
    }
}

// DTOs actualizados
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
    string Estado
);

public record SuministroAdminDto(
    int Id,
    string NumeroContrato,
    string Direccion,
    string Sector,
    string NombreCliente
);