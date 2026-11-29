using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

namespace SistemaElectricidad_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SectoresController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHttpClientFactory _httpClientFactory;

        public SectoresController(AppDbContext context, IHttpClientFactory httpClientFactory)
        {
            _context = context;
            _httpClientFactory = httpClientFactory;
        }

        // Sectores existentes en la BD (para filtros y panel Admin)
        [HttpGet]
        public async Task<IActionResult> GetSectoresRegistrados()
        {
            var sectores = await _context.Sectores
                .AsNoTracking()
                .OrderBy(s => s.NombreCompleto)
                .Select(s => new
                {
                    s.Id,
                    s.Nombre,
                    s.Municipio,
                    s.Provincia,
                    s.NombreCompleto,
                    ClientesCount = s.Suministros.Count
                })
                .ToListAsync();

            return Ok(sectores);
        }

        // Autocompletado de lugares reales en República Dominicana
        [HttpGet("buscar")]
        public async Task<IActionResult> BuscarEnMapa([FromQuery] string q)
        {
            if (string.IsNullOrWhiteSpace(q) || q.Trim().Length < 3)
                return Ok(Array.Empty<object>());

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.UserAgent.ParseAdd("LumoraAppUniversitaria/1.0");

            var url = $"https://nominatim.openstreetmap.org/search?q={Uri.EscapeDataString(q.Trim())}" +
                      "&countrycodes=do&format=jsonv2&addressdetails=1&limit=10&accept-language=es";

            var response = await client.GetFromJsonAsync<List<NominatimResult>>(url);
            if (response is null) return Ok(Array.Empty<object>());

            var resultados = response
                .Select(r =>
                {
                    var addr = r.Address;
                    var municipio = addr?.City ?? addr?.Town ?? addr?.Municipality ?? addr?.County;
                    var provincia = addr?.State;

                    var nombreSector = addr?.Suburb
                        ?? addr?.Neighbourhood
                        ?? addr?.Quarter
                        ?? addr?.Hamlet
                        ?? addr?.Village
                        ?? (!string.IsNullOrWhiteSpace(r.Name) ? r.Name : municipio);

                    var partes = new[] { nombreSector, municipio, provincia }
                        .Where(p => !string.IsNullOrWhiteSpace(p))
                        .Distinct(StringComparer.OrdinalIgnoreCase);

                    return new
                    {
                        nombre = nombreSector,
                        municipio,
                        provincia,
                        nombreCompleto = string.Join(", ", partes),
                        latitud = double.TryParse(r.Lat, System.Globalization.CultureInfo.InvariantCulture, out var lat) ? lat : (double?)null,
                        longitud = double.TryParse(r.Lon, System.Globalization.CultureInfo.InvariantCulture, out var lon) ? lon : (double?)null
                    };
                })
                .Where(x => !string.IsNullOrWhiteSpace(x.nombreCompleto))
                .GroupBy(x => x.nombreCompleto.ToLowerInvariant())
                .Select(g => g.First())
                .ToList();

            return Ok(resultados);
        }
    }

    public class NominatimResult
    {
        public string Name { get; set; } = "";
        public string Lat { get; set; } = "";
        public string Lon { get; set; } = "";
        public NominatimAddress? Address { get; set; }
    }

    public class NominatimAddress
    {
        public string? Neighbourhood { get; set; }
        public string? Suburb { get; set; }
        public string? Quarter { get; set; }
        public string? Hamlet { get; set; }
        public string? Village { get; set; }
        public string? Town { get; set; }
        public string? City { get; set; }
        public string? Municipality { get; set; }
        public string? County { get; set; }
        public string? State { get; set; }
    }
}