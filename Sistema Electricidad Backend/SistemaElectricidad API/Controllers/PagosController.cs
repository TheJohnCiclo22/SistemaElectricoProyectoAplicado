using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PagosController : ControllerBase
{
    private readonly AppDbContext _context;

    public PagosController(AppDbContext context) => _context = context;

    public record PagarFacturaRequest(int FacturaId, string? Metodo);

    [HttpPost]
    public async Task<IActionResult> Pagar(PagarFacturaRequest req)
    {
        var sub = User.FindFirst("sub")?.Value
               ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(sub, out var usuarioId)) return Unauthorized();

        var factura = await _context.Facturas
            .Include(f => f.Suministro)
            .FirstOrDefaultAsync(f => f.Id == req.FacturaId);

        if (factura is null)
            return NotFound(new { mensaje = "Factura no encontrada." });

        var esAdmin = User.IsInRole("Administrador");
        if (factura.Suministro.UsuarioId != usuarioId && !esAdmin)
            return Forbid();

        if (factura.Estado == "Pagada")
            return BadRequest(new { mensaje = "La factura ya está pagada." });

        var ahora = DateTime.UtcNow;
        var sufijo = Guid.NewGuid().ToString("N")[..6].ToUpper();

        var pago = new Pago
        {
            FacturaId = factura.Id,
            Monto = factura.Monto,
            Metodo = string.IsNullOrWhiteSpace(req.Metodo)
                ? "Tarjeta (simulado)"
                : req.Metodo.Trim()[..Math.Min(req.Metodo.Trim().Length, 30)],
            Estado = "Aprobado",
            EsSimulado = true,
            FechaPago = ahora,
            Referencia = $"PAG-{ahora:yyMMddHHmmss}-{sufijo}" // 22 caracteres
        };

        factura.Estado = "Pagada";
        _context.Pagos.Add(pago);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            facturaId = factura.Id,
            estado = factura.Estado,
            referencia = pago.Referencia,
            fechaPago = pago.FechaPago
        });
    }
}