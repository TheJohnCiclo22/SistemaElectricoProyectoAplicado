using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SistemaElectricidad_API.Migrations
{
    /// <inheritdoc />
    public partial class SectoresYImagenes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Suministros_Sector",
                table: "Suministros");

            migrationBuilder.DropColumn(
                name: "Sector",
                table: "Suministros");

            migrationBuilder.AddColumn<int>(
                name: "SectorId",
                table: "Suministros",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "ImagenUrl",
                table: "Reportes",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SectorAfectado",
                table: "Avisos",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(80)",
                oldMaxLength: 80);

            migrationBuilder.CreateTable(
                name: "Sectores",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Nombre = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Municipio = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Provincia = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    NombreCompleto = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Latitud = table.Column<double>(type: "float", nullable: true),
                    Longitud = table.Column<double>(type: "float", nullable: true),
                    FechaRegistro = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Sectores", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Suministros_SectorId",
                table: "Suministros",
                column: "SectorId");

            migrationBuilder.CreateIndex(
                name: "IX_Sectores_NombreCompleto",
                table: "Sectores",
                column: "NombreCompleto",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Suministros_Sectores_SectorId",
                table: "Suministros",
                column: "SectorId",
                principalTable: "Sectores",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Suministros_Sectores_SectorId",
                table: "Suministros");

            migrationBuilder.DropTable(
                name: "Sectores");

            migrationBuilder.DropIndex(
                name: "IX_Suministros_SectorId",
                table: "Suministros");

            migrationBuilder.DropColumn(
                name: "SectorId",
                table: "Suministros");

            migrationBuilder.DropColumn(
                name: "ImagenUrl",
                table: "Reportes");

            migrationBuilder.AddColumn<string>(
                name: "Sector",
                table: "Suministros",
                type: "nvarchar(80)",
                maxLength: 80,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AlterColumn<string>(
                name: "SectorAfectado",
                table: "Avisos",
                type: "nvarchar(80)",
                maxLength: 80,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.CreateIndex(
                name: "IX_Suministros_Sector",
                table: "Suministros",
                column: "Sector");
        }
    }
}
