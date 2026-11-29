using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

// Alta de suministros y simulación de consumo y facturas de prueba. Solo para administradores.
[ApiController]
[Route("api/admin/suministros")]
[Authorize(Policy = "Gestion")]
public class AdminSuministrosController : ControllerBase
{
    private const decimal TarifaKwh = 7.50m; // misma tarifa de referencia que usa el seeder

    // Factor estacional de enero a diciembre, para que la curva de consumo parezca real
    private static readonly decimal[] Estacionalidad =
        { 0.90m, 0.88m, 0.92m, 1.00m, 1.10m, 1.20m, 1.25m, 1.22m, 1.12m, 1.02m, 0.94m, 0.92m };

    private readonly AppDbContext _context;
    private readonly ILogger<AdminSuministrosController> _logger;

    public AdminSuministrosController(AppDbContext context, ILogger<AdminSuministrosController> logger)
    {
        _context = context;
        _logger = logger;
    }

    // GET: api/admin/suministros
    [HttpGet]
    // GET: api/admin/suministros
    [HttpGet]
    public async Task<ActionResult<IEnumerable<SuministroGestionDto>>> ObtenerTodos()
    {
        var suministros = await _context.Suministros
            .AsNoTracking()
            .OrderByDescending(s => s.Id)
            .Select(s => new SuministroGestionDto(
                s.Id,
                s.NumeroContrato,
                s.Direccion,
                s.Sector.NombreCompleto,
                s.UsuarioId,
                s.Usuario != null ? s.Usuario.NombreCompleto : "Sin usuario",
                s.Facturas.Count,
                s.Consumos.Count))
            .ToListAsync();

        return Ok(suministros);
    }

    // POST: api/admin/suministros/simular
    // Genera una vista previa sin guardar nada. La misma semilla produce siempre los mismos datos.
    [Authorize(Policy = "SoloAdmin")]
    [HttpPost("simular")]
    public async Task<ActionResult<SimulacionResultadoDto>> Simular([FromBody] SimulacionDto dto)
    {
        var error = ValidarSimulacion(dto);
        if (error is not null)
            return BadRequest(new { mensaje = error });

        var contrato = await Contratos.SiguienteNumeroAsync(_context);
        var (consumos, facturas, _) = Generar(dto, contrato, DateTime.UtcNow);

        return Ok(new SimulacionResultadoDto(
            contrato,
            consumos.Select(c => new ConsumoSimDto(c.Anio, c.Mes, c.KilovatiosHora, c.CostoEstimado)).ToList(),
            facturas.Select(f => new FacturaSimDto(
                f.NumeroFactura, f.Monto, f.FechaEmision, f.FechaVencimiento, f.Estado)).ToList(),
            facturas.Where(f => f.Estado != "Pagada").Sum(f => f.Monto)));
    }

    // POST: api/admin/suministros
    [HttpPost]
    public async Task<ActionResult<SuministroGestionDto>> Crear([FromBody] CrearSuministroDto dto)
    {
        if (dto.Simulacion is not null && !User.IsInRole("Administrador"))
            return Forbid();

        var direccion = dto.Direccion.Trim();

        if (direccion.Length < 5 || direccion.Length > 250)
            return BadRequest(new { mensaje = "Escribe la dirección del servicio (entre 5 y 250 caracteres)." });

        if (dto.Sector is null ||
            string.IsNullOrWhiteSpace(dto.Sector.Nombre) ||
            string.IsNullOrWhiteSpace(dto.Sector.NombreCompleto))
        {
            return BadRequest(new { mensaje = "Busca y selecciona un sector válido." });
        }

        var nombreSectorCompleto = dto.Sector.NombreCompleto.Trim();
        if (nombreSectorCompleto.Length > 200)
            return BadRequest(new { mensaje = "El nombre del sector es demasiado largo." });

        if (dto.Simulacion is not null)
        {
            var errorSimulacion = ValidarSimulacion(dto.Simulacion);
            if (errorSimulacion is not null)
                return BadRequest(new { mensaje = errorSimulacion });
        }

        var cliente = await _context.Usuarios.AsNoTracking().FirstOrDefaultAsync(u => u.Id == dto.UsuarioId);

        if (cliente is null)
            return NotFound(new { mensaje = "El cliente no existe." });

        if (cliente.Rol != "Cliente")
            return BadRequest(new { mensaje = "Solo se pueden asignar suministros a cuentas de cliente." });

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

        var contrato = await Contratos.SiguienteNumeroAsync(_context);

        var suministro = new Suministro
        {
            NumeroContrato = contrato,
            Direccion = direccion,
            Sector = sector,
            UsuarioId = cliente.Id
        };

        var pagos = new List<Pago>();

        if (dto.Simulacion is not null)
        {
            var (consumos, facturas, pagosGenerados) = Generar(dto.Simulacion, contrato, DateTime.UtcNow);
            suministro.Consumos.AddRange(consumos);
            suministro.Facturas.AddRange(facturas);
            pagos = pagosGenerados;
        }

        _context.Suministros.Add(suministro);
        _context.Pagos.AddRange(pagos);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { mensaje = "No se pudo crear el suministro. Inténtalo de nuevo." });
        }

        _logger.LogInformation(
            "El administrador {Admin} añadió el suministro {Contrato} al cliente {Cliente} (simulado: {Simulado})",
            User.Id(), contrato, cliente.Id, dto.Simulacion is not null);

        return StatusCode(StatusCodes.Status201Created, new SuministroGestionDto(
            suministro.Id,
            suministro.NumeroContrato,
            suministro.Direccion,
            sector.NombreCompleto,
            cliente.Id,
            cliente.NombreCompleto,
            suministro.Facturas.Count,
            suministro.Consumos.Count));
    }

    private static string? ValidarSimulacion(SimulacionDto sim)
    {
        if (sim.Meses < 1 || sim.Meses > 24)
            return "Los meses a simular deben estar entre 1 y 24.";

        if (sim.ConsumoPromedio < 30 || sim.ConsumoPromedio > 2000)
            return "El consumo promedio debe estar entre 30 y 2000 kWh.";

        return null;
    }

    // Consumo de los últimos N meses y facturas de los últimos 6 (o menos), con sus pagos simulados
    private static (List<ConsumoMensual> Consumos, List<Factura> Facturas, List<Pago> Pagos) Generar(
        SimulacionDto sim, string contrato, DateTime hoy)
    {
        var azar = new Random(sim.Semilla);
        var consumos = new List<ConsumoMensual>();
        var facturas = new List<Factura>();
        var pagos = new List<Pago>();

        for (var i = sim.Meses - 1; i >= 0; i--)
        {
            var fecha = hoy.AddMonths(-i);
            var variacion = 0.92m + (decimal)azar.NextDouble() * 0.16m; // variación de ±8 %
            var kwh = Math.Round(sim.ConsumoPromedio * Estacionalidad[fecha.Month - 1] * variacion, 2);

            consumos.Add(new ConsumoMensual
            {
                Anio = fecha.Year,
                Mes = fecha.Month,
                KilovatiosHora = kwh,
                CostoEstimado = Math.Round(kwh * TarifaKwh, 2)
            });
        }

        var mesesFacturados = Math.Min(sim.Meses, 6);

        for (var i = mesesFacturados - 1; i >= 0; i--)
        {
            var fecha = hoy.AddMonths(-i);
            var consumo = consumos.First(c => c.Anio == fecha.Year && c.Mes == fecha.Month);
            var emision = new DateTime(fecha.Year, fecha.Month, 1, 0, 0, 0, DateTimeKind.Utc);

            var estado = i == 0 ? "Pendiente"
                       : i == 1 && sim.IncluirVencida ? "Vencida"
                       : "Pagada";

            var factura = new Factura
            {
                NumeroFactura = $"FAC-{contrato.Replace("CNT-", "")}-{fecha:yyyyMM}",
                Monto = consumo.CostoEstimado,
                FechaEmision = emision,
                FechaVencimiento = emision.AddDays(30),
                Estado = estado
            };
            facturas.Add(factura);

            if (estado == "Pagada")
            {
                pagos.Add(new Pago
                {
                    Factura = factura,
                    Monto = factura.Monto,
                    Metodo = i % 2 == 0 ? "Tarjeta" : "Transferencia",
                    Estado = "Aprobado",
                    EsSimulado = true,
                    FechaPago = emision.AddDays(10),
                    Referencia = $"PAG-{contrato.Replace("CNT-", "")}-{fecha:yyMM}"
                });
            }
        }

        return (consumos, facturas, pagos);
    }

    // POST: api/admin/suministros/consumo-factura
    [Authorize(Policy = "SoloAdmin")]
    [HttpPost("consumo-factura")]
    public async Task<ActionResult> RegistrarConsumoYFacturaUnico([FromBody] RegistrarConsumoUnicoDto dto)
    {
        if (dto.KilovatiosHora < 0 || dto.KilovatiosHora > 5000)
            return BadRequest(new { mensaje = "El consumo en kilovatios hora debe estar entre 0 y 5000." });

        if (dto.Mes < 1 || dto.Mes > 12)
            return BadRequest(new { mensaje = "El mes debe estar entre 1 y 12." });

        var suministro = await _context.Suministros
            .Include(s => s.Consumos)
            .Include(s => s.Facturas)
            .FirstOrDefaultAsync(s => s.Id == dto.SuministroId);

        if (suministro is null)
            return NotFound(new { mensaje = "El suministro no existe." });

        // Validar si ya existe un consumo para ese mismo año y mes en este suministro
        var consumoExistente = suministro.Consumos.FirstOrDefault(c => c.Anio == dto.Anio && c.Mes == dto.Mes);
        if (consumoExistente is not null)
            return Conflict(new { mensaje = "Ya existe un registro de consumo para este suministro en el año y mes indicados." });

        var costoEstimado = Math.Round(dto.KilovatiosHora * TarifaKwh, 2);

        // 1. Crear el registro de consumo mensual
        var nuevoConsumo = new ConsumoMensual
        {
            SuministroId = suministro.Id,
            Anio = dto.Anio,
            Mes = dto.Mes,
            KilovatiosHora = dto.KilovatiosHora,
            CostoEstimado = costoEstimado
        };

        // 2. Generar la factura asociada a ese período
        // 2. Generar la factura asociada a ese período
        var emision = new DateTime(dto.Anio, dto.Mes, 1, 0, 0, 0, DateTimeKind.Utc);

        // Asegúrate de que esta línea esté escrita exactamente así (con comillas dobles y interpolación limpia de C#):
        var numeroFactura = $"FAC-{suministro.NumeroContrato.Replace("CNT-", "")}-{dto.Anio}{dto.Mes:D2}";

        var nuevaFactura = new Factura
        {
            SuministroId = suministro.Id,
            NumeroFactura = numeroFactura, // <-- Aquí se asigna el número corregido
            Monto = costoEstimado,
            FechaEmision = emision,
            FechaVencimiento = emision.AddDays(30),
            Estado = "Pendiente"
        };

        _context.Consumos.Add(nuevoConsumo);
        _context.Facturas.Add(nuevaFactura);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { mensaje = "No se pudo registrar el consumo y la factura. Verifique los datos." });
        }

        _logger.LogInformation(
            "El administrador {Admin} registró consumo manual y factura para el suministro {Contrato} (Período: {Mes}/{Anio})",
            User.Id(), suministro.NumeroContrato, dto.Mes, dto.Anio);

        return StatusCode(StatusCodes.Status201Created, new { mensaje = "Consumo registrado y factura emitida exitosamente." });
    }


}

// Numeración de contratos: CNT-1001, CNT-1002...
public static class Contratos
{
    public static async Task<string> SiguienteNumeroAsync(AppDbContext context)
    {
        var existentes = await context.Suministros.AsNoTracking().Select(s => s.NumeroContrato).ToListAsync();

        var maximo = existentes
            .Select(n => n.StartsWith("CNT-") && int.TryParse(n[4..], out var v) ? v : 0)
            .DefaultIfEmpty(1000)
            .Max();

        return $"CNT-{Math.Max(maximo, 1000) + 1}";
    }
}

public record SimulacionDto(int Meses, decimal ConsumoPromedio, bool IncluirVencida, int Semilla);

public record CrearSuministroDto(int UsuarioId, string Direccion, SectorRegistroDto? Sector, SimulacionDto? Simulacion);

public record SuministroGestionDto(
    int Id,
    string NumeroContrato,
    string Direccion,
    string Sector,
    int UsuarioId,
    string NombreCliente,
    int CantidadFacturas,
    int CantidadConsumos);

public record ConsumoSimDto(int Anio, int Mes, decimal KilovatiosHora, decimal CostoEstimado);

public record FacturaSimDto(
    string NumeroFactura,
    decimal Monto,
    DateTime FechaEmision,
    DateTime FechaVencimiento,
    string Estado);

public record SimulacionResultadoDto(
    string NumeroContrato,
    List<ConsumoSimDto> Consumos,
    List<FacturaSimDto> Facturas,
    decimal TotalPendiente);

public record RegistrarConsumoUnicoDto(int SuministroId, int Anio, int Mes, decimal KilovatiosHora);