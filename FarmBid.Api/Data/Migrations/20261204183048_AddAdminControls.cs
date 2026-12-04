using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FarmBid.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddAdminControls : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsArchived",
                table: "crop_category",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsArchived",
                table: "crop",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsArchived",
                table: "crop_category");

            migrationBuilder.DropColumn(
                name: "IsArchived",
                table: "crop");
        }
    }
}
