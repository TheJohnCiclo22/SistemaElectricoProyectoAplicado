using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Models;
using System.Reflection.Emit;

namespace SistemaElectricidad_API.Data;

public class AppDbContext : DbContext
{
    // Constructor principal para inyectar la configuración de conexión
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // Definición de las tablas (DbSets) que mapean las entidades con la base de datos
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Suministro> Suministros => Set<Suministro>();
    public DbSet<SolicitudSuministro> SolicitudesSuministro => Set<SolicitudSuministro>();
    public DbSet<Sector> Sectores => Set<Sector>();
    public DbSet<Factura> Facturas => Set<Factura>();
    public DbSet<ConsumoMensual> Consumos => Set<ConsumoMensual>();
    public DbSet<Pago> Pagos => Set<Pago>();
    public DbSet<Reporte> Reportes => Set<Reporte>();
    public DbSet<Aviso> Avisos => Set<Aviso>();

    public DbSet<RegistroActividad> RegistrosActividad => Set<RegistroActividad>();

    // Configuración avanzada de esquemas, restricciones y relaciones (Fluent API)
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Reglas y restricciones para la tabla de Usuarios
        modelBuilder.Entity<Usuario>(e =>
        {
            e.Property(x => x.NombreCompleto).HasMaxLength(150).IsRequired();
            e.Property(x => x.Email).HasMaxLength(150).IsRequired();
            e.Property(x => x.PasswordHash).IsRequired();
            e.Property(x => x.Rol).HasMaxLength(30).IsRequired();
            e.HasIndex(x => x.Email).IsUnique(); // El correo electrónico no se puede duplicar
        });

        // Reglas para los Sectores reales registrados desde el mapa
        modelBuilder.Entity<Sector>(e =>
        {
            e.Property(x => x.Nombre).HasMaxLength(100).IsRequired();
            e.Property(x => x.Municipio).HasMaxLength(100);
            e.Property(x => x.Provincia).HasMaxLength(100);
            e.Property(x => x.NombreCompleto).HasMaxLength(200).IsRequired();
            e.HasIndex(x => x.NombreCompleto).IsUnique();
        });

        // Reglas de Suministros y su relación con Usuarios y Sectores
        modelBuilder.Entity<Suministro>(e =>
        {
            e.Property(x => x.NumeroContrato).HasMaxLength(30).IsRequired();
            e.Property(x => x.Direccion).HasMaxLength(250).IsRequired();
            e.HasIndex(x => x.NumeroContrato).IsUnique();

            e.HasOne(x => x.Usuario)
             .WithMany(u => u.Suministros)
             .HasForeignKey(x => x.UsuarioId); // Relación: Un usuario tiene muchos suministros

            e.HasOne(x => x.Sector)
             .WithMany(s => s.Suministros)
             .HasForeignKey(x => x.SectorId)
             .OnDelete(DeleteBehavior.Restrict); // Evita borrar un sector si tiene contratos asociados

            e.Property(x => x.MotivoInactivacion).HasMaxLength(300);
        });

        // Reglas para las Solicitudes públicas de nuevo suministro
        modelBuilder.Entity<SolicitudSuministro>(e =>
        {
            e.Property(x => x.NombreCompleto).HasMaxLength(150).IsRequired();
            e.Property(x => x.Email).HasMaxLength(150).IsRequired();
            e.Property(x => x.PasswordHash).IsRequired();
            e.Property(x => x.Direccion).HasMaxLength(250).IsRequired();

            e.Property(x => x.SectorNombre).HasMaxLength(100).IsRequired();
            e.Property(x => x.SectorMunicipio).HasMaxLength(100);
            e.Property(x => x.SectorProvincia).HasMaxLength(100);
            e.Property(x => x.SectorNombreCompleto).HasMaxLength(200).IsRequired();

            e.Property(x => x.Estado).HasMaxLength(20).IsRequired();
            e.Property(x => x.MotivoRechazo).HasMaxLength(500);

            e.HasIndex(x => new { x.Estado, x.FechaSolicitud });
            e.HasIndex(x => x.Email);

            e.HasOne(x => x.ResueltoPor)
             .WithMany()
             .HasForeignKey(x => x.ResueltoPorId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.Suministro)
             .WithMany()
             .HasForeignKey(x => x.SuministroId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // Reglas de Facturas, montos decimales y relación con Suministros
        modelBuilder.Entity<Factura>(e =>
        {
            e.Property(x => x.NumeroFactura).HasMaxLength(30).IsRequired();
            e.Property(x => x.Estado).HasMaxLength(20).IsRequired();
            e.Property(x => x.Monto).HasPrecision(18, 2); // Precisión monetaria exacta
            e.HasIndex(x => x.NumeroFactura).IsUnique();
            e.HasOne(x => x.Suministro)
             .WithMany(s => s.Facturas)
             .HasForeignKey(x => x.SuministroId); // Relación: Un suministro tiene muchas facturas
        });

        // Reglas de Consumos y restricción para evitar duplicados mensuales por suministro
        modelBuilder.Entity<ConsumoMensual>(e =>
        {
            e.Property(x => x.KilovatiosHora).HasPrecision(10, 2);
            e.Property(x => x.CostoEstimado).HasPrecision(18, 2);
            // No puede haber dos registros del mismo mes y año para el mismo suministro
            e.HasIndex(x => new { x.SuministroId, x.Anio, x.Mes }).IsUnique();
            e.HasOne(x => x.Suministro)
             .WithMany(s => s.Consumos)
             .HasForeignKey(x => x.SuministroId);
        });

        // Reglas de Pagos y protección contra borrado en cascada
        modelBuilder.Entity<Pago>(e =>
        {
            e.Property(x => x.Monto).HasPrecision(18, 2);
            e.Property(x => x.Metodo).HasMaxLength(30).IsRequired();
            e.Property(x => x.Estado).HasMaxLength(20).IsRequired();
            e.Property(x => x.Referencia).HasMaxLength(30).IsRequired();
            e.HasIndex(x => x.Referencia).IsUnique();
            e.HasOne(x => x.Factura)
             .WithMany()
             .HasForeignKey(x => x.FacturaId)
             .OnDelete(DeleteBehavior.Restrict); // Evita eliminar una factura si tiene pagos registrados
        });

        // Reglas para los Reportes de averías o reclamos
        modelBuilder.Entity<Reporte>(e =>
        {
            e.Property(x => x.Tipo).HasMaxLength(40).IsRequired();
            e.Property(x => x.Descripcion).HasMaxLength(1000).IsRequired();
            e.Property(x => x.Estado).HasMaxLength(20).IsRequired();
            e.Property(x => x.NotaSeguimiento).HasMaxLength(1000);
            e.Property(x => x.ImagenUrl).HasMaxLength(300);
            e.HasIndex(x => x.Estado);
            e.HasOne(x => x.Suministro)
             .WithMany()
             .HasForeignKey(x => x.SuministroId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // Reglas para los Avisos o comunicados públicos
        modelBuilder.Entity<Aviso>(e =>
        {
            e.Property(x => x.Titulo).HasMaxLength(150).IsRequired();
            e.Property(x => x.Mensaje).HasMaxLength(1000).IsRequired();
            e.Property(x => x.Tipo).HasMaxLength(30).IsRequired();
            e.Property(x => x.SectorAfectado).HasMaxLength(200).IsRequired();
            e.HasIndex(x => new { x.Activo, x.FechaPublicacion }); // Optimiza la búsqueda de avisos activos
        });

        //reglas para los regristros de actividad
        modelBuilder.Entity<RegistroActividad>(e =>
        {
            e.Property(x => x.Modulo).HasMaxLength(40).IsRequired();
            e.Property(x => x.Accion).HasMaxLength(80).IsRequired();
            e.Property(x => x.Detalle).HasMaxLength(500).IsRequired();
            e.HasIndex(x => new { x.UsuarioId, x.FechaUtc });

            e.HasOne(x => x.Usuario)
             .WithMany()
             .HasForeignKey(x => x.UsuarioId)
             .OnDelete(DeleteBehavior.Restrict);
        });
    }
}