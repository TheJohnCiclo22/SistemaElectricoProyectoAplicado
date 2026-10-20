using Microsoft.EntityFrameworkCore;
using SistemaElectricidad_API.Data;

var builder = WebApplication.CreateBuilder(args);

// 1. Configurar CORS para permitir peticiones desde React (Vite: http://localhost:5173)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// 2. Registrar DbContext con SQL Server
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();

var app = builder.Build();

// 3. Aplicar migraciones automáticamente y sembrar datos de prueba
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AppDbContext>();
        context.Database.Migrate(); // Crea la BD y aplica las migraciones
        await DbSeeder.SeedAsync(context); // Inserta los datos iniciales
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Ocurrió un error al inicializar la base de datos.");
    }
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi(); // Habilita el punto final OpenAPI nativo
}

app.UseHttpsRedirection();

// 4. Usar CORS antes de los endpoints
app.UseCors("AllowReactApp");

app.UseAuthorization();

app.MapControllers();

app.Run();