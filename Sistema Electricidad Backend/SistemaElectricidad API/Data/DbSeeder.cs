using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Models;

namespace SistemaElectricidad_API.Data;

// Carga datos de prueba la primera vez que la base de datos está vacía
public static class DbSeeder
{
    private const decimal TarifaKwh = 7.50m;

    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Usuarios.AnyAsync()) return; // ya hay datos, no repetir

        var hoy = DateTime.UtcNow;
        var hasher = new PasswordHasher<Usuario>();

        // --- Sectores reales iniciales ---
        var sectorAltagracia = new Sector
        {
            Nombre = "Barrio La Altagracia",
            Municipio = "Cotuí",
            Provincia = "Sánchez Ramírez",
            NombreCompleto = "Barrio La Altagracia, Cotuí, Sánchez Ramírez",
            Latitud = 19.0527,
            Longitud = -70.1494
        };

        var sectorPuebloNuevo = new Sector
        {
            Nombre = "Pueblo Nuevo",
            Municipio = "Cotuí",
            Provincia = "Sánchez Ramírez",
            NombreCompleto = "Pueblo Nuevo, Cotuí, Sánchez Ramírez",
            Latitud = 19.0581,
            Longitud = -70.1532
        };

        // --- Usuarios ---
        var admin = new Usuario
        {
            NombreCompleto = "Administrador Lumora",
            Email = "admin@lumora.com",
            Rol = "Administrador"
        };
        admin.PasswordHash = hasher.HashPassword(admin, "Admin123!");

        var cliente = new Usuario
        {
            NombreCompleto = "María Pérez",
            Email = "maria.perez@correo.com",
            Rol = "Cliente"
        };
        cliente.PasswordHash = hasher.HashPassword(cliente, "Cliente123!");

        // --- Suministros con consumos (12 meses) y facturas (6 meses) ---
        var pagos = new List<Pago>();

        var s1 = CrearSuministro(
            "CNT-1001", "Calle Principal #45", sectorAltagracia,
            new[] { 165m, 158m, 172m, 190m, 215m, 240m, 255m, 250m, 230m, 205m, 185m, 170m },
            hoy, facturaAnteriorVencida: true, pagos);

        var s2 = CrearSuministro(
            "CNT-1002", "Av. Las Palmas #12", sectorPuebloNuevo,
            new[] { 95m, 92m, 98m, 105m, 118m, 130m, 138m, 135m, 125m, 110m, 102m, 97m },
            hoy, facturaAnteriorVencida: false, pagos);

        cliente.Suministros.AddRange(new[] { s1, s2 });

        // --- Reportes de ejemplo ---
        var reportes = new List<Reporte>
        {
            new()
            {
                Suministro = s1,
                Tipo = "Averia",
                Descripcion = "Se fue la luz en la calle desde la madrugada.",
                Estado = "EnRevision",
                FechaCreacion = hoy.AddDays(-2),
                FechaActualizacion = hoy.AddDays(-1),
                NotaSeguimiento = "Un técnico evalúa la zona afectada."
            },
            new()
            {
                Suministro = s1,
                Tipo = "FluctuacionVoltaje",
                Descripcion = "Las luces parpadean por las noches.",
                Estado = "Resuelto",
                FechaCreacion = hoy.AddDays(-20),
                FechaActualizacion = hoy.AddDays(-18),
                NotaSeguimiento = "Se reemplazó el transformador de la calle."
            }
        };

        // --- Avisos (coincidiendo con los sectores reales registrados) ---
        var avisos = new List<Aviso>
        {
            new()
            {
                Titulo = "Mantenimiento programado",
                Mensaje = "Habrá un corte de servicio de 8:00 a. m. a 12:00 m. por trabajos de mantenimiento en la red.",
                Tipo = "Mantenimiento",
                SectorAfectado = sectorPuebloNuevo.NombreCompleto,
                FechaPublicacion = hoy.AddDays(-1)
            },
            new()
            {
                Titulo = "Interrupción imprevista",
                Mensaje = "Una falla en una línea de distribución dejó sin servicio a varias calles. Nuestro equipo trabaja en la reparación.",
                Tipo = "Interrupcion",
                SectorAfectado = sectorAltagracia.NombreCompleto,
                FechaPublicacion = hoy.AddHours(-6)
            },
            new()
            {
                Titulo = "Fechas de facturación",
                Mensaje = "Las facturas del mes ya están disponibles en el portal. Recuerda pagar antes del vencimiento.",
                Tipo = "Facturacion",
                SectorAfectado = "General",
                FechaPublicacion = hoy.AddDays(-5)
            },
            new()
            {
                Titulo = "Trabajos finalizados",
                Mensaje = "Concluyó el mantenimiento en la subestación y el servicio fue restablecido.",
                Tipo = "Mantenimiento",
                SectorAfectado = sectorAltagracia.NombreCompleto,
                FechaPublicacion = hoy.AddDays(-15),
                Activo = false
            }
        };

        db.Usuarios.AddRange(admin, cliente);
        db.Pagos.AddRange(pagos);
        db.Reportes.AddRange(reportes);
        db.Avisos.AddRange(avisos);

        await db.SaveChangesAsync();
    }

    private static Suministro CrearSuministro(
        string contrato, string direccion, Sector sector,
        decimal[] kwhPorMes, DateTime hoy, bool facturaAnteriorVencida, List<Pago> pagos)
    {
        var suministro = new Suministro
        {
            NumeroContrato = contrato,
            Direccion = direccion,
            Sector = sector
        };

        // Consumo de los últimos 12 meses (del más antiguo al más reciente)
        for (int i = 11; i >= 0; i--)
        {
            var fecha = hoy.AddMonths(-i);
            var kwh = kwhPorMes[11 - i];

            suministro.Consumos.Add(new ConsumoMensual
            {
                Anio = fecha.Year,
                Mes = fecha.Month,
                KilovatiosHora = kwh,
                CostoEstimado = kwh * TarifaKwh
            });
        }

        // Facturas de los últimos 6 meses
        for (int i = 5; i >= 0; i--)
        {
            var fecha = hoy.AddMonths(-i);
            var consumo = suministro.Consumos.First(c => c.Anio == fecha.Year && c.Mes == fecha.Month);
            var emision = new DateTime(fecha.Year, fecha.Month, 1, 0, 0, 0, DateTimeKind.Utc);

            var estado = i == 0 ? "Pendiente"
                       : i == 1 && facturaAnteriorVencida ? "Vencida"
                       : "Pagada";

            var factura = new Factura
            {
                NumeroFactura = $"FAC-{contrato.Replace("CNT-", "")}-{fecha:yyyyMM}",
                Monto = consumo.CostoEstimado,
                FechaEmision = emision,
                FechaVencimiento = emision.AddDays(30),
                Estado = estado
            };
            suministro.Facturas.Add(factura);

            if (estado == "Pagada")
            {
                pagos.Add(new Pago
                {
                    Factura = factura,
                    Monto = factura.Monto,
                    Metodo = i % 2 == 0 ? "Tarjeta" : "Transferencia",
                    Estado = "Aprobado",
                    EsSimulado = true,
                    FechaPago = emision.AddDays(10)
                });
            }
        }

        return suministro;
    }
}