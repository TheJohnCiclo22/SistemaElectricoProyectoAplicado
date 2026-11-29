using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SistemaElectricidad_API.Migrations
{
    /// <inheritdoc />
    public partial class SolicitudesSuministro : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "SolicitudesSuministro",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    NombreCompleto = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Direccion = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    SectorNombre = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    SectorMunicipio = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    SectorProvincia = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    SectorNombreCompleto = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    SectorLatitud = table.Column<double>(type: "float", nullable: true),
                    SectorLongitud = table.Column<double>(type: "float", nullable: true),
                    Estado = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    FechaSolicitud = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FechaResolucion = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ResueltoPorId = table.Column<int>(type: "int", nullable: true),
                    MotivoRechazo = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    SuministroId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SolicitudesSuministro", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SolicitudesSuministro_Suministros_SuministroId",
                        column: x => x.SuministroId,
                        principalTable: "Suministros",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_SolicitudesSuministro_Usuarios_ResueltoPorId",
                        column: x => x.ResueltoPorId,
                        principalTable: "Usuarios",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_SolicitudesSuministro_Email",
                table: "SolicitudesSuministro",
                column: "Email");

            migrationBuilder.CreateIndex(
                name: "IX_SolicitudesSuministro_Estado_FechaSolicitud",
                table: "SolicitudesSuministro",
                columns: new[] { "Estado", "FechaSolicitud" });

            migrationBuilder.CreateIndex(
                name: "IX_SolicitudesSuministro_ResueltoPorId",
                table: "SolicitudesSuministro",
                column: "ResueltoPorId");

            migrationBuilder.CreateIndex(
                name: "IX_SolicitudesSuministro_SuministroId",
                table: "SolicitudesSuministro",
                column: "SuministroId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SolicitudesSuministro");
        }
    }
}
