using System.Security.Claims;

namespace SistemaElectricidad_API.Controllers;

// Datos de quien hace la petición, leídos del token
public static class UsuarioActual
{
    public static int Id(this ClaimsPrincipal usuario) =>
        int.TryParse(usuario.FindFirst("sub")?.Value, out var id) ? id : 0;

    public static bool EsAdmin(this ClaimsPrincipal usuario) => usuario.IsInRole("Administrador");
}
