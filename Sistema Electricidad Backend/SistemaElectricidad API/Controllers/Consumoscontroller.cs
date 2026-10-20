using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ConsumosController : ControllerBase
{
    private readonly AppDbContext _context;

    public ConsumosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/consumos?suministroId=1&anio=2026
    // Devuelve los registros ordenados del más antiguo al más reciente (ideal para gráficos)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ConsumoDto>>> ObtenerConsumos(
        [FromQuery] int? suministroId,
        [FromQuery] int? anio)
    {
        var query = _context.Consumos.AsNoTracking().AsQueryable();

        if (suministroId.HasValue)
            query = query.Where(c => c.SuministroId == suministroId.Value);

        if (anio.HasValue)
            query = query.Where(c => c.Anio == anio.Value);

        var consumos = await query
            .OrderBy(c => c.Anio)
            .ThenBy(c => c.Mes)
            .Select(c => new ConsumoDto(
                c.Id,
                c.SuministroId,
                c.Suministro!.NumeroContrato,
                c.Anio,
                c.Mes,
                c.KilovatiosHora,
                c.CostoEstimado))
            .ToListAsync();

        return Ok(consumos);
    }

    // GET: api/consumos/resumen?suministroId=1
    // Indicadores de los últimos 12 meses para las tarjetas del dashboard
    [HttpGet("resumen")]
    public async Task<ActionResult<ResumenConsumoDto>> ObtenerResumen([FromQuery] int suministroId)
    {
        var ultimos = await _context.Consumos
            .AsNoTracking()
            .Where(c => c.SuministroId == suministroId)
            .OrderByDescending(c => c.Anio)
            .ThenByDescending(c => c.Mes)
            .Take(12)
            .ToListAsync();

        if (ultimos.Count == 0)
            return NotFound();

        var actual = ultimos[0];
        var mayor = ultimos.MaxBy(c => c.KilovatiosHora)!;

        decimal? variacion = null;
        if (ultimos.Count > 1 && ultimos[1].KilovatiosHora > 0)
        {
            variacion = Math.Round(
                (actual.KilovatiosHora - ultimos[1].KilovatiosHora) / ultimos[1].KilovatiosHora * 100, 1);
        }

        return Ok(new ResumenConsumoDto(
            TotalKwh: ultimos.Sum(c => c.KilovatiosHora),
            PromedioKwh: Math.Round(ultimos.Average(c => c.KilovatiosHora), 2),
            TotalCosto: ultimos.Sum(c => c.CostoEstimado),
            KwhMesActual: actual.KilovatiosHora,
            CostoMesActual: actual.CostoEstimado,
            VariacionPorcentual: variacion,
            AnioMayorConsumo: mayor.Anio,
            MesMayorConsumo: mayor.Mes,
            KwhMayorConsumo: mayor.KilovatiosHora));
    }
}

public record ConsumoDto(
    int Id,
    int SuministroId,
    string NumeroContrato,
    int Anio,
    int Mes,
    decimal KilovatiosHora,
    decimal CostoEstimado);

public record ResumenConsumoDto(
    decimal TotalKwh,
    decimal PromedioKwh,
    decimal TotalCosto,
    decimal KwhMesActual,
    decimal CostoMesActual,
    decimal? VariacionPorcentual,
    int AnioMayorConsumo,
    int MesMayorConsumo,
    decimal KwhMayorConsumo);