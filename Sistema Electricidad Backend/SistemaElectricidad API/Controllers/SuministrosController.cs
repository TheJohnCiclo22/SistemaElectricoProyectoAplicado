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

    // GET: api/suministros/usuario/2
    [HttpGet("usuario/{usuarioId:int}")]
    public async Task<ActionResult<IEnumerable<SuministroDto>>>
        ObtenerPorUsuario(int usuarioId)
    {
        var suministros = await _context.Suministros
            .AsNoTracking()
            .Where(s => s.UsuarioId == usuarioId)
            .Select(s => new SuministroDto(
                s.Id,
                s.NumeroContrato,
                s.Direccion,
                s.Sector,
                s.Facturas
                    .OrderByDescending(f => f.FechaEmision)
                    .Take(2)
                    .Select(f => new FacturaSuministroDto(
                        f.Id,
                        f.NumeroFactura,
                        f.Monto,
                        f.Estado
                    ))
                    .ToList()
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
    List<FacturaSuministroDto> Facturas
);

public record FacturaSuministroDto(
    int Id,
    string NumeroFactura,
    decimal Monto,
    string Estado
);