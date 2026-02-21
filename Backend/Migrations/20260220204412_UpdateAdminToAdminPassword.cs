using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BarberStock.Migrations
{
    /// <inheritdoc />
    public partial class UpdateAdminToAdminPassword : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$pZOvfOE/xfmPiR33PSl/guLFGBHIHJJRnY2EXNFmuuD3QsrC9GOk.");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$8gg6.tRjas97b/hiag6S3O.Vc2urIOZIDM92WUoKM/M68Y6Lg8uXi");
        }
    }
}
