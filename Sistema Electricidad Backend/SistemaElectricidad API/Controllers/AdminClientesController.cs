using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers;

// Lista solo cuentas de cliente. El personal la usa para asignar suministros y ayudar a clientes,
// sin acceso a administradores ni a otros empleados (eso queda en admin/usuarios, solo para administradores).
[ApiController]
[Route("api/admin/clientes")]
[Authorize(Policy = "Gestion")]
public class AdminClientesController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminClientesController(AppDbContext context) => _context = context;

    // GET: api/admin/clientes
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClienteResumenDto>>> Obtener()
    {
        var clientes = await _context.Usuarios
            .AsNoTracking()
            .Where(u => u.Rol == "Cliente")
            .OrderBy(u => u.NombreCompleto)
            .Select(u => new ClienteResumenDto(u.Id, u.NombreCompleto, u.Email, u.Suministros.Count))
            .ToListAsync();

        return Ok(clientes);
    }
}

public record ClienteResumenDto(int Id, string NombreCompleto, string Email, int CantidadContratos);
