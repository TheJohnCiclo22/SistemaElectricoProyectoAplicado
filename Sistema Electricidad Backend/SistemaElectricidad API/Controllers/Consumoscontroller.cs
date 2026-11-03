using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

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


    [HttpPost("registrar-consumo-factura")]
    public async Task<IActionResult> RegistrarConsumoYFactura([FromBody] RegistrarConsumoDto dto)
    {
        // 1. Buscar el suministro al que se le va a registrar el consumo
        var suministro = await _context.Suministros
            .Include(s => s.Consumos)
            .Include(s => s.Facturas)
            .FirstOrDefaultAsync(s => s.Id == dto.SuministroId);

        if (suministro == null)
            return NotFound(new { mensaje = "El suministro especificado no existe." });

        // 2. Verificar si ya existe un consumo para ese mes y año en este suministro
        bool yaExiste = suministro.Consumos.Any(c => c.Anio == dto.Anio && c.Mes == dto.Mes);
        if (yaExiste)
            return BadRequest(new { mensaje = "Ya existe un registro de consumo para este periodo." });

        // 3. Calcular costo (Tarifa fija de ejemplo: 7.50 por kWh)
        decimal tarifaKwh = 7.50m;
        decimal costoTotal = dto.KilovatiosHora * tarifaKwh;

        // 4. Crear el registro de consumo mensual
        var nuevoConsumo = new ConsumoMensual
        {
            SuministroId = dto.SuministroId,
            Anio = dto.Anio,
            Mes = dto.Mes,
            KilovatiosHora = dto.KilovatiosHora,
            CostoEstimado = costoTotal
        };

        // 5. CONSTRUIR LA FECHA REAL BASADA EN EL AÑO Y MES SELECCIONADOS (Ej: 2024-02-01)
        var fechaEmisionReal = new DateTime(dto.Anio, dto.Mes, 1, 0, 0, 0, DateTimeKind.Utc);

        string mesStr = dto.Mes.ToString("D2");
        var nuevaFactura = new Factura
        {
            SuministroId = dto.SuministroId,
            NumeroFactura = $"FAC-{suministro.NumeroContrato.Replace("CNT-", "")}-{dto.Anio}{mesStr}",
            Monto = costoTotal,
            FechaEmision = fechaEmisionReal, // <--- Aquí usamos la fecha correspondiente al periodo
            FechaVencimiento = fechaEmisionReal.AddDays(30), // <--- Vencimiento a 30 días de esa emisión
            Estado = "Pendiente"
        };

        // 6. Guardar en la base de datos
        _context.Consumos.Add(nuevoConsumo);
        _context.Facturas.Add(nuevaFactura);
        await _context.SaveChangesAsync();

        return Ok(new { mensaje = "Consumo y factura generados exitosamente.", facturaId = nuevaFactura.Id });
    }

    // DTO para recibir los datos desde React
    public record RegistrarConsumoDto(
        int SuministroId,
        int Anio,
        int Mes,
        decimal KilovatiosHora);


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