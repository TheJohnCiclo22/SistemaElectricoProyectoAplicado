using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Models;
using System.Reflection.Emit;

namespace SistemaElectricidad_API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Suministro> Suministros => Set<Suministro>();
    public DbSet<Factura> Facturas => Set<Factura>();
    public DbSet<ConsumoMensual> Consumos => Set<ConsumoMensual>();
    public DbSet<Pago> Pagos => Set<Pago>();
    public DbSet<Reporte> Reportes => Set<Reporte>();
    public DbSet<Aviso> Avisos => Set<Aviso>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Usuario>(e =>
        {
            e.Property(x => x.NombreCompleto).HasMaxLength(150).IsRequired();
            e.Property(x => x.Email).HasMaxLength(150).IsRequired();
            e.Property(x => x.PasswordHash).IsRequired();
            e.Property(x => x.Rol).HasMaxLength(30).IsRequired();
            e.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<Suministro>(e =>
        {
            e.Property(x => x.NumeroContrato).HasMaxLength(30).IsRequired();
            e.Property(x => x.Direccion).HasMaxLength(250).IsRequired();
            e.Property(x => x.Sector).HasMaxLength(80).IsRequired();
            e.HasIndex(x => x.NumeroContrato).IsUnique();
            e.HasIndex(x => x.Sector);
            e.HasOne(x => x.Usuario)
             .WithMany(u => u.Suministros)
             .HasForeignKey(x => x.UsuarioId);
        });

        modelBuilder.Entity<Factura>(e =>
        {
            e.Property(x => x.NumeroFactura).HasMaxLength(30).IsRequired();
            e.Property(x => x.Estado).HasMaxLength(20).IsRequired();
            e.Property(x => x.Monto).HasPrecision(18, 2);
            e.HasIndex(x => x.NumeroFactura).IsUnique();
            e.HasOne(x => x.Suministro)
             .WithMany(s => s.Facturas)
             .HasForeignKey(x => x.SuministroId);
        });

        modelBuilder.Entity<ConsumoMensual>(e =>
        {
            e.Property(x => x.KilovatiosHora).HasPrecision(10, 2);
            e.Property(x => x.CostoEstimado).HasPrecision(18, 2);
            // Un solo registro por suministro, año y mes
            e.HasIndex(x => new { x.SuministroId, x.Anio, x.Mes }).IsUnique();
            e.HasOne(x => x.Suministro)
             .WithMany(s => s.Consumos)
             .HasForeignKey(x => x.SuministroId);
        });

        modelBuilder.Entity<Pago>(e =>
        {
            e.Property(x => x.Monto).HasPrecision(18, 2);
            e.Property(x => x.Metodo).HasMaxLength(30).IsRequired();
            e.Property(x => x.Estado).HasMaxLength(20).IsRequired();
            e.Property(x => x.Referencia).HasMaxLength(30).IsRequired();
            e.HasIndex(x => x.Referencia).IsUnique();
            // Los pagos se conservan aunque se intente borrar la factura
            e.HasOne(x => x.Factura)
             .WithMany()
             .HasForeignKey(x => x.FacturaId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Reporte>(e =>
        {
            e.Property(x => x.Tipo).HasMaxLength(40).IsRequired();
            e.Property(x => x.Descripcion).HasMaxLength(1000).IsRequired();
            e.Property(x => x.Estado).HasMaxLength(20).IsRequired();
            e.Property(x => x.NotaSeguimiento).HasMaxLength(1000);
            e.HasIndex(x => x.Estado);
            e.HasOne(x => x.Suministro)
             .WithMany()
             .HasForeignKey(x => x.SuministroId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Aviso>(e =>
        {
            e.Property(x => x.Titulo).HasMaxLength(150).IsRequired();
            e.Property(x => x.Mensaje).HasMaxLength(1000).IsRequired();
            e.Property(x => x.Tipo).HasMaxLength(30).IsRequired();
            e.Property(x => x.SectorAfectado).HasMaxLength(80).IsRequired();
            e.HasIndex(x => new { x.Activo, x.FechaPublicacion });
        });
    }
}