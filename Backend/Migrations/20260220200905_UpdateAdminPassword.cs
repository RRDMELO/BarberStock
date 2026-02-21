using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BarberStock.Migrations
{
    /// <inheritdoc />
    public partial class UpdateAdminPassword : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "DataCriacao", "PasswordHash" },
                values: new object[] { new DateTime(2026, 2, 20, 0, 0, 0, 0, DateTimeKind.Utc), "$2a$11$U5jK4L8W0q6h3kzLIh7FhOB0VfqYRjspHrMYSgLSra0Fxver76RD6" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "DataCriacao", "PasswordHash" },
                values: new object[] { new DateTime(2026, 2, 19, 1, 16, 16, 63, DateTimeKind.Utc).AddTicks(5022), "$2a$11$XrjWxXBXTuQw6K0P3HS4wuqg/FLH6iVNRsuygugE.z6RRvgwJC5rC" });
        }
    }
}
