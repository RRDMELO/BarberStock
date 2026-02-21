using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BarberStock.Migrations
{
    /// <inheritdoc />
    public partial class UpdateAdminPasswordToAdmin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$8gg6.tRjas97b/hiag6S3O.Vc2urIOZIDM92WUoKM/M68Y6Lg8uXi");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$U5jK4L8W0q6h3kzLIh7FhOB0VfqYRjspHrMYSgLSra0Fxver76RD6");
        }
    }
}
